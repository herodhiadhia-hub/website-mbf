package main

import (
	"context"
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"math/big"
	"net/http"
	"net/smtp"
	"net/url"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/go-sql-driver/mysql"
	"golang.org/x/crypto/bcrypt"
)

var (
	db       *sql.DB
	sessions = map[string]int{}
	sessMu   sync.RWMutex

	otpStore = map[string]otpEntry{}
	otpMu    sync.Mutex
)

type otpEntry struct {
	Code      string
	ExpiresAt time.Time
}

type RegistrationRow struct {
	RegID         string `json:"reg_id"`
	Category      string `json:"category"`
	ItemID        string `json:"item_id"`
	ItemName      string `json:"item_name"`
	ItemType      string `json:"item_type"`
	Price         int    `json:"price"`
	TeamName      string `json:"team_name"`
	Member2       string `json:"member2"`
	Member3       string `json:"member3"`
	FullName      string `json:"full_name"`
	BirthDate     string `json:"birth_date"`
	Domicile      string `json:"domicile"`
	Institution   string `json:"institution"`
	Whatsapp      string `json:"whatsapp"`
	PaymentMethod string `json:"payment_method"`
	ExtraJSON     string `json:"extra_json"`
	Status        string `json:"status"`
}

func main() {
	cfg := mysql.NewConfig()
	cfg.User = "root"
	cfg.Passwd = ""
	cfg.Net = "tcp"
	cfg.Addr = "127.0.0.1:3306"
	cfg.DBName = "db_mbf18"
	cfg.ParseTime = true

	var err error
	db, err = sql.Open("mysql", cfg.FormatDSN())
	if err != nil {
		log.Fatal("Gagal membuka driver MySQL:", err)
	}
	defer db.Close()

	if err = db.Ping(); err != nil {
		log.Fatal("MySQL belum menyala! Pastikan MySQL di XAMPP sudah Start: ", err)
	}

	_, err = db.Exec(`CREATE TABLE IF NOT EXISTS user_profiles (
		user_id INT NOT NULL PRIMARY KEY,
		institution VARCHAR(255) NOT NULL DEFAULT '',
		province_code VARCHAR(12) NOT NULL DEFAULT '',
		province VARCHAR(120) NOT NULL DEFAULT '',
		city VARCHAR(120) NOT NULL DEFAULT ''
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`)
	if err != nil {
		log.Fatal("Gagal menyiapkan tabel profil akun:", err)
	}
	if err = ensureUserRoleColumn(); err != nil {
		log.Fatal("Gagal menyiapkan peran akun:", err)
	}
	if len(os.Args) > 1 && os.Args[1] == "create-admin" {
		email := strings.ToLower(strings.TrimSpace(os.Getenv("ADMIN_EMAIL")))
		password := os.Getenv("ADMIN_PASSWORD")
		if err = createAdminAccount(email, password); err != nil {
			log.Fatal("Gagal membuat akun admin:", err)
		}
		fmt.Printf("Akun admin %s berhasil disiapkan.\n", email)
		return
	}

	_ = os.MkdirAll("uploads", 0755)

	mux := http.NewServeMux()
	mux.HandleFunc("/api/auth", handleAuth)
	mux.HandleFunc("/api/register-account", handleRegisterAccount)
	mux.HandleFunc("/api/google-config", handleGoogleConfig)
	mux.HandleFunc("/api/auth-gmail", handleGmailAuth)
	mux.HandleFunc("/api/forgot-password", handleForgotPassword)
	mux.HandleFunc("/api/reset-password", handleResetPassword)
	mux.HandleFunc("/api/registrations", handleGetRegistrations)
	mux.HandleFunc("/api/register", handleSubmitRegister)
	mux.HandleFunc("/api/register-collective", handleCollectiveRegistration)
	mux.HandleFunc("/api/profile", handleUpdateProfile)
	mux.HandleFunc("/api/admin/registrations", handleAdminRegistrations)
	mux.HandleFunc("/api/admin/registration-status", handleAdminRegistrationStatus)
	mux.HandleFunc("/api/admin/accounts", handleAdminAccounts)
	mux.HandleFunc("/api/admin/account", handleAdminAccountUpdate)
	mux.HandleFunc("/api/admin/files", handleAdminFile)
	mux.HandleFunc("/api/logout", handleLogout)
	mux.HandleFunc("/uploads/", func(w http.ResponseWriter, r *http.Request) {
		http.NotFound(w, r)
	})

	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/" {
			http.Redirect(w, r, "/login.html", http.StatusFound)
			return
		}
		if r.URL.Path == "/index.html" {
			http.Redirect(w, r, "/login.html", http.StatusFound)
			return
		}
		http.FileServer(http.Dir(".")).ServeHTTP(w, r)
	})

	fmt.Println("Server Go + MySQL Daftar FIX aktif di: http://localhost:8080/")
	log.Fatal(http.ListenAndServe(":8080", mux))
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func ensureUserRoleColumn() error {
	var count int
	err := db.QueryRow(`SELECT COUNT(*) FROM information_schema.COLUMNS
		WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'role'`).Scan(&count)
	if err != nil {
		return err
	}
	if count == 0 {
		_, err = db.Exec("ALTER TABLE users ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'user'")
	}
	return err
}

func createAdminAccount(email, password string) error {
	if !strings.Contains(email, "@") || len(email) > 254 || strings.ContainsAny(email, "\r\n") {
		return fmt.Errorf("ADMIN_EMAIL tidak valid")
	}
	if len(password) < 6 || len(password) > 72 {
		return fmt.Errorf("ADMIN_PASSWORD harus terdiri dari 6 sampai 72 karakter")
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return fmt.Errorf("gagal mengamankan password: %w", err)
	}
	_, err = db.Exec(`INSERT INTO users (email, password, auth_provider, role)
		VALUES (?, ?, 'local', 'admin')
		ON DUPLICATE KEY UPDATE password = VALUES(password), auth_provider = 'local', role = 'admin'`,
		email, string(hash))
	if err != nil {
		return fmt.Errorf("gagal menyimpan akun admin: %w", err)
	}
	return nil
}

func randomToken(bytesLen int) string {
	b := make([]byte, bytesLen)
	_, _ = rand.Read(b)
	return hex.EncodeToString(b)
}

func generateOTP() string {
	n, _ := rand.Int(rand.Reader, big.NewInt(900000))
	return fmt.Sprintf("%06d", n.Int64()+100000)
}

func createSessionCookie(w http.ResponseWriter, userID int) {
	http.SetCookie(w, &http.Cookie{
		Name:     "mbf18_session",
		Value:    strconv.Itoa(userID),
		Path:     "/",
		HttpOnly: true,
		MaxAge:   86400 * 7,
	})
}

func getSessionUserID(r *http.Request) (int, bool) {
	cookie, err := r.Cookie("mbf18_session")
	if err != nil || cookie.Value == "" {
		return 0, false
	}
	uid, err := strconv.Atoi(cookie.Value)
	if err != nil || uid <= 0 {
		return 0, false
	}
	return uid, true
}

func handleAuth(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]any{"success": false})
		return
	}
	_ = r.ParseMultipartForm(10 << 20)
	email := strings.ToLower(strings.TrimSpace(r.FormValue("email")))
	password := r.FormValue("password")

	if !strings.Contains(email, "@") || len(password) < 6 {
		writeJSON(w, http.StatusBadRequest, map[string]any{
			"success": false,
			"message": "Format email tidak valid atau password minimal 6 karakter.",
		})
		return
	}

	var userID int
	var hashedPass string
	var role string
	err := db.QueryRow("SELECT id, password, role FROM users WHERE email = ?", email).Scan(&userID, &hashedPass, &role)

	if err == sql.ErrNoRows {
		writeJSON(w, http.StatusUnauthorized, map[string]any{
			"success": false,
			"message": "Akun belum terdaftar. Silakan buat akun terlebih dahulu.",
		})
		return
	} else if err == nil {
		if bcrypt.CompareHashAndPassword([]byte(hashedPass), []byte(password)) != nil {
			writeJSON(w, http.StatusUnauthorized, map[string]any{"success": false, "message": "Password salah untuk email ini."})
			return
		}
	} else {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Kesalahan database MySQL."})
		return
	}

	createSessionCookie(w, userID)
	writeJSON(w, http.StatusOK, map[string]any{"success": true, "email": email, "role": role})
}

func validateAccountRegistration(email, password, confirmPassword, whatsapp, institution, provinceCode, province, city string) string {
	if !strings.Contains(email, "@") || len(email) > 254 || strings.ContainsAny(email, "\r\n") {
		return "Format email tidak valid."
	}
	if len(password) < 6 || len(password) > 72 {
		return "Password harus terdiri dari 6 sampai 72 karakter."
	}
	if password != confirmPassword {
		return "Password dan konfirmasi password tidak sama."
	}
	if whatsapp == "" || len(whatsapp) > 50 || institution == "" || len(institution) > 255 ||
		len(provinceCode) > 12 || province == "" || len(province) > 120 ||
		city == "" || len(city) > 120 {
		return "Lengkapi nomor HP, institusi, provinsi, dan kota/kabupaten dengan benar."
	}
	return ""
}

func handleRegisterAccount(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]any{"success": false})
		return
	}
	if err := r.ParseMultipartForm(5 << 20); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Data pendaftaran akun tidak valid."})
		return
	}

	email := strings.ToLower(strings.TrimSpace(r.FormValue("email")))
	password := r.FormValue("password")
	confirmPassword := r.FormValue("confirmPassword")
	whatsapp := strings.TrimSpace(r.FormValue("whatsapp"))
	institution := strings.TrimSpace(r.FormValue("institution"))
	provinceCode := strings.TrimSpace(r.FormValue("provinceCode"))
	province := strings.TrimSpace(r.FormValue("province"))
	city := strings.TrimSpace(r.FormValue("city"))

	if message := validateAccountRegistration(email, password, confirmPassword, whatsapp, institution, provinceCode, province, city); message != "" {
		writeJSON(w, http.StatusBadRequest, map[string]any{
			"success": false,
			"message": message,
		})
		return
	}

	hashBytes, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		log.Printf("Gagal mengamankan password pendaftaran: %v", err)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal menyiapkan akun."})
		return
	}

	tx, err := db.Begin()
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memulai pendaftaran akun."})
		return
	}
	defer tx.Rollback()

	result, err := tx.Exec(
		"INSERT INTO users (email, password, auth_provider, whatsapp) VALUES (?, ?, 'local', ?)",
		email, string(hashBytes), whatsapp,
	)
	if err != nil {
		if mysqlErr, ok := err.(*mysql.MySQLError); ok && mysqlErr.Number == 1062 {
			writeJSON(w, http.StatusConflict, map[string]any{"success": false, "message": "Email ini sudah terdaftar. Silakan login."})
			return
		}
		log.Printf("Gagal membuat akun %q: %v", email, err)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal membuat akun."})
		return
	}

	userID, err := result.LastInsertId()
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal menyimpan akun."})
		return
	}
	_, err = tx.Exec(
		"INSERT INTO user_profiles (user_id, institution, province_code, province, city) VALUES (?, ?, ?, ?, ?)",
		userID, institution, provinceCode, province, city,
	)
	if err != nil {
		log.Printf("Gagal menyimpan profil akun %q: %v", email, err)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal menyimpan profil akun."})
		return
	}
	if err = tx.Commit(); err != nil {
		log.Printf("Gagal menyelesaikan pendaftaran akun %q: %v", email, err)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal menyelesaikan pendaftaran akun."})
		return
	}

	createSessionCookie(w, int(userID))
	writeJSON(w, http.StatusCreated, map[string]any{"success": true, "email": email})
}

func handleGoogleConfig(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]any{"success": false})
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{
		"clientId": strings.TrimSpace(os.Getenv("GOOGLE_CLIENT_ID")),
	})
}

func verifyGoogleIDToken(ctx context.Context, idToken, clientID string) (string, error) {
	if idToken == "" || len(idToken) > 8192 {
		return "", fmt.Errorf("kredensial Google tidak valid")
	}

	query := url.Values{}
	query.Set("id_token", idToken)
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, "https://oauth2.googleapis.com/tokeninfo?"+query.Encode(), nil)
	if err != nil {
		return "", fmt.Errorf("gagal menyiapkan verifikasi Google: %w", err)
	}

	client := &http.Client{Timeout: 5 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return "", fmt.Errorf("gagal menghubungi Google untuk verifikasi: %w", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return "", fmt.Errorf("Google menolak kredensial dengan status %d", resp.StatusCode)
	}

	var claims struct {
		Iss           string          `json:"iss"`
		Aud           string          `json:"aud"`
		Exp           json.RawMessage `json:"exp"`
		Email         string          `json:"email"`
		EmailVerified json.RawMessage `json:"email_verified"`
	}
	if err := json.NewDecoder(io.LimitReader(resp.Body, 1<<20)).Decode(&claims); err != nil {
		return "", fmt.Errorf("respons verifikasi Google tidak valid: %w", err)
	}
	var expiresAt int64
	if err := json.Unmarshal(claims.Exp, &expiresAt); err != nil {
		var expString string
		if stringErr := json.Unmarshal(claims.Exp, &expString); stringErr != nil {
			return "", fmt.Errorf("masa berlaku kredensial Google tidak valid")
		}
		expiresAt, err = strconv.ParseInt(expString, 10, 64)
		if err != nil {
			return "", fmt.Errorf("masa berlaku kredensial Google tidak valid: %w", err)
		}
	}
	var emailVerified bool
	if err := json.Unmarshal(claims.EmailVerified, &emailVerified); err != nil {
		var verifiedString string
		if stringErr := json.Unmarshal(claims.EmailVerified, &verifiedString); stringErr == nil {
			emailVerified = strings.EqualFold(verifiedString, "true")
		}
	}
	if claims.Iss != "https://accounts.google.com" && claims.Iss != "accounts.google.com" {
		return "", fmt.Errorf("penerbit kredensial Google tidak valid")
	}
	if claims.Aud != clientID {
		return "", fmt.Errorf("kredensial Google ditujukan untuk aplikasi lain")
	}
	if expiresAt <= time.Now().Unix() {
		return "", fmt.Errorf("kredensial Google sudah kedaluwarsa")
	}
	if !emailVerified || !strings.Contains(claims.Email, "@") {
		return "", fmt.Errorf("email Google belum terverifikasi")
	}

	return strings.ToLower(strings.TrimSpace(claims.Email)), nil
}

func handleGmailAuth(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]any{"success": false})
		return
	}
	_ = r.ParseMultipartForm(5 << 20)
	clientID := strings.TrimSpace(os.Getenv("GOOGLE_CLIENT_ID"))
	if clientID == "" {
		writeJSON(w, http.StatusServiceUnavailable, map[string]any{
			"success": false,
			"message": "Login Google belum dikonfigurasi. Admin perlu mengatur GOOGLE_CLIENT_ID.",
		})
		return
	}

	email, err := verifyGoogleIDToken(r.Context(), r.FormValue("credential"), clientID)
	if err != nil {
		log.Printf("Verifikasi login Google gagal: %v", err)
		writeJSON(w, http.StatusUnauthorized, map[string]any{
			"success": false,
			"message": "Kredensial Google tidak valid atau sudah kedaluwarsa. Silakan coba lagi.",
		})
		return
	}

	var userID int
	err = db.QueryRow("SELECT id FROM users WHERE email = ?", email).Scan(&userID)
	if err == sql.ErrNoRows {
		writeJSON(w, http.StatusUnauthorized, map[string]any{
			"success": false,
			"message": "Akun Google belum terdaftar. Silakan buat akun terlebih dahulu.",
		})
		return
	} else if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Kesalahan database saat login Google."})
		return
	}

	createSessionCookie(w, userID)
	writeJSON(w, http.StatusOK, map[string]any{"success": true, "email": email})
}

func sendEmailOTP(toEmail, code string) error {
	smtpHost := os.Getenv("SMTP_HOST")
	smtpPort := os.Getenv("SMTP_PORT")
	smtpUser := os.Getenv("SMTP_USER")
	smtpPass := os.Getenv("SMTP_PASS")

	if smtpHost == "" || smtpPort == "" || smtpUser == "" || smtpPass == "" {
		return fmt.Errorf("SMTP belum dikonfigurasi")
	}

	msg := []byte("To: " + toEmail + "\r\n" +
		"From: " + smtpUser + "\r\n" +
		"Subject: Kode Reset Password MBI Big Fair 18\r\n" +
		"MIME-Version: 1.0\r\n" +
		"Content-Type: text/plain; charset=UTF-8\r\n" +
		"\r\n" +
		"Kode verifikasi penggantian password akun MBF 18 Anda adalah: " + code + "\r\n" +
		"Kode berlaku selama 10 menit.\r\n")

	auth := smtp.PlainAuth("", smtpUser, smtpPass, smtpHost)
	return smtp.SendMail(smtpHost+":"+smtpPort, auth, smtpUser, []string{toEmail}, msg)
}

func handleForgotPassword(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]any{"success": false})
		return
	}
	_ = r.ParseMultipartForm(5 << 20)
	email := strings.ToLower(strings.TrimSpace(r.FormValue("email")))

	var userID int
	err := db.QueryRow("SELECT id FROM users WHERE email = ?", email).Scan(&userID)
	if err == sql.ErrNoRows {
		writeJSON(w, http.StatusNotFound, map[string]any{
			"success": false,
			"message": "Email tidak ditemukan. Pastikan email sudah pernah terdaftar.",
		})
		return
	}

	code := generateOTP()
	if errMail := sendEmailOTP(email, code); errMail != nil {
		log.Printf("Gagal mengirim OTP reset password: %v", errMail)
		writeJSON(w, http.StatusBadGateway, map[string]any{
			"success": false,
			"message": "Email berisi kode verifikasi gagal dikirim. Silakan coba lagi atau hubungi admin.",
		})
		return
	}

	otpMu.Lock()
	otpStore[email] = otpEntry{Code: code, ExpiresAt: time.Now().Add(10 * time.Minute)}
	otpMu.Unlock()

	writeJSON(w, http.StatusOK, map[string]any{
		"success": true,
		"message": "Kode verifikasi 6 digit telah dikirim ke email " + email,
	})
}

func handleResetPassword(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]any{"success": false})
		return
	}
	_ = r.ParseMultipartForm(5 << 20)
	email := strings.ToLower(strings.TrimSpace(r.FormValue("email")))
	code := strings.TrimSpace(r.FormValue("code"))
	newPass := r.FormValue("newPassword")

	if len(newPass) < 6 {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Password baru minimal 6 karakter."})
		return
	}

	otpMu.Lock()
	entry, exists := otpStore[email]
	if !exists || time.Now().After(entry.ExpiresAt) || entry.Code != code {
		otpMu.Unlock()
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Kode verifikasi salah atau sudah kedaluwarsa."})
		return
	}
	delete(otpStore, email)
	otpMu.Unlock()

	hashBytes, _ := bcrypt.GenerateFromPassword([]byte(newPass), bcrypt.DefaultCost)
	_, err := db.Exec("UPDATE users SET password = ? WHERE email = ?", string(hashBytes), email)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memperbarui password."})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"success": true, "message": "Password berhasil diganti! Silakan login kembali."})
}

func handleGetRegistrations(w http.ResponseWriter, r *http.Request) {
	userID, ok := getSessionUserID(r)
	if !ok {
		writeJSON(w, http.StatusOK, map[string]any{"loggedIn": false})
		return
	}

	var email, whatsapp string
	if err := db.QueryRow("SELECT email, COALESCE(whatsapp,'') FROM users WHERE id = ?", userID).Scan(&email, &whatsapp); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"loggedIn": false})
		return
	}
	var institution, provinceCode, province, city string
	profileErr := db.QueryRow(
		"SELECT institution, province_code, province, city FROM user_profiles WHERE user_id = ?",
		userID,
	).Scan(&institution, &provinceCode, &province, &city)
	if profileErr != nil && profileErr != sql.ErrNoRows {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"loggedIn": false})
		return
	}

	rows, err := db.Query(`SELECT reg_id, category, item_id, item_name, item_type, price, 

COALESCE(team_name,''), COALESCE(member2,''), COALESCE(member3,''),
full_name, COALESCE(birth_date,''), COALESCE(domicile,''), institution, COALESCE(whatsapp,''), payment_method, COALESCE(extra_json,'{}'), status
FROM registrations WHERE user_id = ? ORDER BY id ASC`, userID)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"loggedIn": false})
		return
	}
	defer rows.Close()
	list := []RegistrationRow{}
	for rows.Next() {
		var item RegistrationRow
		if err := rows.Scan(&item.RegID, &item.Category, &item.ItemID, &item.ItemName, &item.ItemType, &item.Price,
			&item.TeamName, &item.Member2, &item.Member3, &item.FullName, &item.BirthDate,
			&item.Domicile, &item.Institution, &item.Whatsapp, &item.PaymentMethod, &item.ExtraJSON, &item.Status); err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]any{"loggedIn": false})
			return
		}
		list = append(list, item)
	}
	if err := rows.Err(); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"loggedIn": false})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"loggedIn": true,
		"profile": map[string]string{
			"email":        email,
			"whatsapp":     whatsapp,
			"institution":  institution,
			"provinceCode": provinceCode,
			"province":     province,
			"city":         city,
		},
		"registrations": list,
	})
}

func requireAdmin(w http.ResponseWriter, r *http.Request) (int, bool) {
	userID, ok := getSessionUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]any{"success": false, "message": "Silakan login kembali."})
		return 0, false
	}
	var role string
	if err := db.QueryRow("SELECT role FROM users WHERE id = ?", userID).Scan(&role); err != nil {
		if err == sql.ErrNoRows {
			writeJSON(w, http.StatusUnauthorized, map[string]any{"success": false, "message": "Sesi login tidak valid."})
		} else {
			log.Printf("Gagal memeriksa hak akses admin untuk akun %d: %v", userID, err)
			writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memeriksa hak akses."})
		}
		return 0, false
	}
	if role != "admin" {
		writeJSON(w, http.StatusForbidden, map[string]any{"success": false, "message": "Akses khusus admin."})
		return 0, false
	}
	return userID, true
}

type AdminRegistration struct {
	RegID         string   `json:"reg_id"`
	Email         string   `json:"email"`
	Category      string   `json:"category"`
	ItemName      string   `json:"item_name"`
	ItemType      string   `json:"item_type"`
	TeamName      string   `json:"team_name"`
	Price         int      `json:"price"`
	PaymentMethod string   `json:"payment_method"`
	Files         []string `json:"files"`
	Status        string   `json:"status"`
}

func collectStoredUploadPaths(value any, paths map[string]struct{}) {
	switch typed := value.(type) {
	case string:
		if strings.HasPrefix(typed, "uploads/") {
			name := strings.TrimPrefix(typed, "uploads/")
			if name != "" && filepath.Base(name) == name {
				paths[name] = struct{}{}
			}
		}
	case []any:
		for _, item := range typed {
			collectStoredUploadPaths(item, paths)
		}
	case map[string]any:
		for _, item := range typed {
			collectStoredUploadPaths(item, paths)
		}
	}
}

func handleAdminRegistrations(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]any{"success": false})
		return
	}
	if _, ok := requireAdmin(w, r); !ok {
		return
	}
	rows, err := db.Query(`SELECT r.reg_id, u.email, r.category, r.item_name, r.item_type,
		COALESCE(r.team_name,''), r.price, COALESCE(r.payment_method,''), COALESCE(r.payment_file,''),
		COALESCE(r.twibbon_file,''), COALESCE(r.story_file,''), COALESCE(r.follow_file,''),
		COALESCE(r.extra_json,'{}'), r.status
		FROM registrations r JOIN users u ON u.id = r.user_id ORDER BY r.id DESC`)
	if err != nil {
		log.Printf("Gagal memuat pendaftaran untuk admin: %v", err)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memuat pendaftaran."})
		return
	}
	defer rows.Close()
	registrations := []AdminRegistration{}
	for rows.Next() {
		var item AdminRegistration
		var paymentFile, twibbonFile, storyFile, followFile, extraJSON string
		if err := rows.Scan(&item.RegID, &item.Email, &item.Category, &item.ItemName, &item.ItemType,
			&item.TeamName, &item.Price, &item.PaymentMethod, &paymentFile, &twibbonFile,
			&storyFile, &followFile, &extraJSON, &item.Status); err != nil {
			log.Printf("Gagal membaca pendaftaran admin: %v", err)
			writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal membaca data pendaftaran."})
			return
		}
		files := map[string]struct{}{}
		for _, path := range []string{paymentFile, twibbonFile, storyFile, followFile} {
			collectStoredUploadPaths(path, files)
		}
		var extra any
		if err := json.Unmarshal([]byte(extraJSON), &extra); err != nil {
			log.Printf("Gagal membaca lampiran pendaftaran %s: %v", item.RegID, err)
		} else {
			collectStoredUploadPaths(extra, files)
		}
		for name := range files {
			item.Files = append(item.Files, name)
		}
		sort.Strings(item.Files)
		registrations = append(registrations, item)
	}
	if err := rows.Err(); err != nil {
		log.Printf("Gagal menyelesaikan daftar pendaftaran admin: %v", err)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memuat pendaftaran."})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"success": true, "registrations": registrations})
}

func handleAdminRegistrationStatus(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]any{"success": false})
		return
	}
	if _, ok := requireAdmin(w, r); !ok {
		return
	}
	var input struct {
		RegID  string `json:"reg_id"`
		Status string `json:"status"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20)).Decode(&input); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Data status tidak valid."})
		return
	}
	if input.RegID == "" || (input.Status != "Pending" && input.Status != "Verified") {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Pilih status pendaftaran yang valid."})
		return
	}
	result, err := db.Exec("UPDATE registrations SET status = ? WHERE reg_id = ?", input.Status, input.RegID)
	if err != nil {
		log.Printf("Gagal mengubah status pendaftaran %s: %v", input.RegID, err)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memperbarui status pendaftaran."})
		return
	}
	affected, err := result.RowsAffected()
	if err != nil {
		log.Printf("Gagal memeriksa perubahan status pendaftaran %s: %v", input.RegID, err)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memeriksa perubahan status."})
		return
	}
	if affected == 0 {
		var exists int
		if err := db.QueryRow("SELECT 1 FROM registrations WHERE reg_id = ?", input.RegID).Scan(&exists); err == sql.ErrNoRows {
			writeJSON(w, http.StatusNotFound, map[string]any{"success": false, "message": "Pendaftaran tidak ditemukan."})
			return
		} else if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memeriksa pendaftaran."})
			return
		}
	}
	writeJSON(w, http.StatusOK, map[string]any{"success": true})
}

type AdminAccount struct {
	ID          int    `json:"id"`
	Email       string `json:"email"`
	Whatsapp    string `json:"whatsapp"`
	Institution string `json:"institution"`
	Province    string `json:"province"`
	City        string `json:"city"`
}

func handleAdminAccounts(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]any{"success": false})
		return
	}
	if _, ok := requireAdmin(w, r); !ok {
		return
	}
	rows, err := db.Query(`SELECT u.id, u.email, COALESCE(u.whatsapp,''), COALESCE(p.institution,''),
		COALESCE(p.province,''), COALESCE(p.city,'')
		FROM users u LEFT JOIN user_profiles p ON p.user_id = u.id
		WHERE u.role = 'user' ORDER BY u.email`)
	if err != nil {
		log.Printf("Gagal memuat akun peserta untuk admin: %v", err)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memuat akun peserta."})
		return
	}
	defer rows.Close()
	accounts := []AdminAccount{}
	for rows.Next() {
		var account AdminAccount
		if err := rows.Scan(&account.ID, &account.Email, &account.Whatsapp, &account.Institution, &account.Province, &account.City); err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal membaca akun peserta."})
			return
		}
		accounts = append(accounts, account)
	}
	if err := rows.Err(); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memuat akun peserta."})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"success": true, "accounts": accounts})
}

func handleAdminAccountUpdate(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]any{"success": false})
		return
	}
	if _, ok := requireAdmin(w, r); !ok {
		return
	}
	var account AdminAccount
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20)).Decode(&account); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Data akun tidak valid."})
		return
	}
	account.Email = strings.ToLower(strings.TrimSpace(account.Email))
	account.Whatsapp = strings.TrimSpace(account.Whatsapp)
	account.Institution = strings.TrimSpace(account.Institution)
	account.Province = strings.TrimSpace(account.Province)
	account.City = strings.TrimSpace(account.City)
	if account.ID <= 0 || !strings.Contains(account.Email, "@") || len(account.Email) > 254 ||
		account.Whatsapp == "" || len(account.Whatsapp) > 50 || account.Institution == "" ||
		len(account.Institution) > 255 || account.Province == "" || len(account.Province) > 120 ||
		account.City == "" || len(account.City) > 120 {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Lengkapi email, nomor WhatsApp, institusi, provinsi, dan kota dengan benar."})
		return
	}
	tx, err := db.Begin()
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memulai perubahan akun."})
		return
	}
	defer tx.Rollback()
	var role string
	if err := tx.QueryRow("SELECT role FROM users WHERE id = ? FOR UPDATE", account.ID).Scan(&role); err != nil {
		if err == sql.ErrNoRows {
			writeJSON(w, http.StatusNotFound, map[string]any{"success": false, "message": "Akun peserta tidak ditemukan."})
		} else {
			writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memuat akun peserta."})
		}
		return
	}
	if role != "user" {
		writeJSON(w, http.StatusForbidden, map[string]any{"success": false, "message": "Akun admin tidak dapat diubah dari pengelolaan peserta."})
		return
	}
	if _, err := tx.Exec("UPDATE users SET email = ?, whatsapp = ? WHERE id = ?", account.Email, account.Whatsapp, account.ID); err != nil {
		log.Printf("Gagal mengubah akun peserta %d: %v", account.ID, err)
		writeJSON(w, http.StatusConflict, map[string]any{"success": false, "message": "Email sudah digunakan atau akun gagal diperbarui."})
		return
	}
	_, err = tx.Exec(`INSERT INTO user_profiles (user_id, institution, province, city)
		VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE institution = VALUES(institution),
		province = VALUES(province), city = VALUES(city)`,
		account.ID, account.Institution, account.Province, account.City)
	if err != nil {
		log.Printf("Gagal memperbarui profil peserta %d oleh admin: %v", account.ID, err)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal menyimpan profil peserta."})
		return
	}
	if err := tx.Commit(); err != nil {
		log.Printf("Gagal menyelesaikan perubahan akun peserta %d: %v", account.ID, err)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal menyelesaikan perubahan akun."})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"success": true})
}

func handleAdminFile(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]any{"success": false})
		return
	}
	if _, ok := requireAdmin(w, r); !ok {
		return
	}
	name := r.URL.Query().Get("name")
	if name == "" || name == "." || name == ".." || filepath.Base(name) != name || strings.ContainsAny(name, `/\`) {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Nama berkas tidak valid."})
		return
	}
	file, err := os.Open(filepath.Join("uploads", name))
	if err != nil {
		if os.IsNotExist(err) {
			http.NotFound(w, r)
			return
		}
		log.Printf("Gagal membuka lampiran admin %q: %v", name, err)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal membuka lampiran."})
		return
	}
	defer file.Close()
	info, err := file.Stat()
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal membaca lampiran."})
		return
	}
	w.Header().Set("Content-Disposition", fmt.Sprintf(`attachment; filename="%s"`, name))
	w.Header().Set("X-Content-Type-Options", "nosniff")
	http.ServeContent(w, r, name, info.ModTime(), file)
}

func saveOptionalFile(r *http.Request, fieldName string) (string, error) {
	return saveFileWithExtensions(r, fieldName, ".jpg", ".jpeg", ".png", ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".csv")
}

func saveFileWithExtensions(r *http.Request, fieldName string, allowedExtensions ...string) (string, error) {
	file, header, err := r.FormFile(fieldName)
	if err != nil {
		return "", nil
	}
	defer file.Close()
	ext := strings.ToLower(filepath.Ext(header.Filename))
	allowed := false
	for _, allowedExt := range allowedExtensions {
		if ext == allowedExt {
			allowed = true
			break
		}
	}
	if !allowed {
		return "", fmt.Errorf("format file %s tidak didukung", fieldName)
	}
	newName := fmt.Sprintf("%s_%d_%s%s", fieldName, time.Now().Unix(), randomToken(4), ext)
	dstPath := filepath.Join("uploads", newName)
	dst, err := os.Create(dstPath)
	if err != nil {
		return "", err
	}
	defer dst.Close()
	if _, err := io.Copy(dst, file); err != nil {
		return "", err
	}
	return "uploads/" + newName, nil
}

func competitionDetails(itemID string) (string, int, bool) {
	switch itemID {
	case "c1":
		return "IRHAMNA (Olimpiade PAI)", 2, true
	case "c2":
		return "OCIANS (Olimpiad of Social & Science)", 3, true
	case "c3":
		return "ERUDITE (English Tournament)", 2, true
	case "c4":
		return "STORM (Story Telling)", 1, true
	case "c5":
		return "ESCIMO (English Speech)", 1, true
	case "c6":
		return "BARIKNA (Qiraatul Kutub)", 1, true
	case "c7":
		return "MUTTAQINA (MTQ)", 1, true
	case "c8":
		return "FESBAN (Festival Al-Banjari)", 3, true
	case "c9":
		return "QOBILNA (Kaligrafi)", 1, true
	case "c10":
		return "BALLIGHNA (Pidato Arab)", 1, true
	default:
		return "", 0, false
	}
}

func competitionBatchPrice(itemID string, now time.Time) (int, string, bool) {
	wib := time.FixedZone("WIB", 7*60*60)
	now = now.In(wib)
	start := time.Date(2026, time.December, 1, 0, 0, 0, 0, wib)
	jan := time.Date(2027, time.January, 1, 0, 0, 0, 0, wib)
	feb := time.Date(2027, time.February, 1, 0, 0, 0, 0, wib)
	closeDate := time.Date(2027, time.March, 16, 0, 0, 0, 0, wib)

	batchIndex := -1
	batchName := ""
	switch {
	case !now.Before(start) && now.Before(jan):
		batchIndex, batchName = 0, "Batch 1"
	case !now.Before(jan) && now.Before(feb):
		batchIndex, batchName = 1, "Batch 2"
	case !now.Before(feb) && now.Before(closeDate):
		batchIndex, batchName = 2, "Batch 3"
	}
	if batchIndex < 0 {
		return 0, "", false
	}

	prices := []int{70000, 80000, 90000}
	switch itemID {
	case "c1", "c3":
		prices = []int{90000, 105000, 115000}
	case "c2":
		prices = []int{105000, 120000, 135000}
	}
	if _, _, ok := competitionDetails(itemID); !ok {
		return 0, "", false
	}
	return prices[batchIndex], batchName, true
}

func handleStandardRegistration(w http.ResponseWriter, r *http.Request, userID int, category, itemID string) {
	var itemName, batchName string
	var participantCount, price int
	if category == "competition" {
		var ok bool
		itemName, participantCount, ok = competitionDetails(itemID)
		if !ok {
			writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Cabang lomba tidak valid."})
			return
		}
		var isOpen bool
		price, batchName, isOpen = competitionBatchPrice(itemID, time.Now())
		if !isOpen {
			writeJSON(w, http.StatusGone, map[string]any{"success": false, "message": "Periode pendaftaran lomba sedang tutup."})
			return
		}
	} else if category == "event" && itemID == "e4" {
		itemName, participantCount, price = "ILC (Indonesian Leadership Competition)", 3, 110000
	} else {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Pendaftaran tidak valid."})
		return
	}

	var validMode bool
	participantCount, validMode = registrationParticipantCount(category, r.FormValue("registrationMode"), participantCount)
	if !validMode {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Pendaftaran lomba harus menggunakan mode Single."})
		return
	}

	submittedPrice, _ := strconv.Atoi(r.FormValue("price"))
	if submittedPrice != price || (category == "competition" && r.FormValue("batch") != batchName) {
		writeJSON(w, http.StatusConflict, map[string]any{"success": false, "message": "Batch atau harga berubah. Muat ulang halaman untuk melihat tagihan terbaru."})
		return
	}

	school := strings.TrimSpace(r.FormValue("schoolName"))
	schoolEmail := strings.ToLower(strings.TrimSpace(r.FormValue("schoolEmail")))
	mentorName := strings.TrimSpace(r.FormValue("mentorName"))
	mentorGender := r.FormValue("mentorGender")
	if school == "" || !strings.Contains(schoolEmail, "@") || mentorName == "" ||
		(mentorGender != "Laki-laki" && mentorGender != "Perempuan") {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Lengkapi data sekolah dan pembimbing dengan benar."})
		return
	}
	var province, city string
	profileErr := db.QueryRow(
		"SELECT province, city FROM user_profiles WHERE user_id = ?",
		userID,
	).Scan(&province, &city)
	if profileErr != nil && profileErr != sql.ErrNoRows {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memuat data profil akun."})
		return
	}
	domicile := strings.Trim(strings.TrimSpace(city)+", "+strings.TrimSpace(province), ", ")

	participants := make([]map[string]string, 0, participantCount)
	memberNames := make([]string, participantCount)
	for index := 1; index <= participantCount; index++ {
		name := strings.TrimSpace(r.FormValue(fmt.Sprintf("participantName%d", index)))
		gender := r.FormValue(fmt.Sprintf("participantGender%d", index))
		if name == "" || (gender != "Laki-laki" && gender != "Perempuan") {
			writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": fmt.Sprintf("Lengkapi nama dan jenis kelamin peserta %d.", index)})
			return
		}

		photoFile, err := saveOptionalFile(r, fmt.Sprintf("participantPhoto%d", index))
		if err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": err.Error()})
			return
		}
		cardFile, err := saveOptionalFile(r, fmt.Sprintf("studentCard%d", index))
		if err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": err.Error()})
			return
		}
		twibbonFile, err := saveOptionalFile(r, fmt.Sprintf("twibbonProof%d", index))
		if err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": err.Error()})
			return
		}
		if photoFile == "" || cardFile == "" || twibbonFile == "" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": fmt.Sprintf("Foto 3x4, kartu pelajar, dan twibbon peserta %d wajib diunggah.", index)})
			return
		}
		memberNames[index-1] = name
		participants = append(participants, map[string]string{
			"name": name, "gender": gender, "photoFile": photoFile,
			"studentCardFile": cardFile, "twibbonFile": twibbonFile,
		})
	}

	posterFile, err := saveOptionalFile(r, "posterProof")
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": err.Error()})
		return
	}
	instagramFollowFile, err := saveOptionalFile(r, "instagramFollowProof")
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": err.Error()})
		return
	}
	tiktokFollowFile, err := saveOptionalFile(r, "tiktokFollowProof")
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": err.Error()})
		return
	}
	paymentFile, err := saveOptionalFile(r, "paymentProof")
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": err.Error()})
		return
	}
	if posterFile == "" || instagramFollowFile == "" || tiktokFollowFile == "" || paymentFile == "" {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Bukti poster, follow Instagram, follow TikTok, dan pembayaran wajib diunggah."})
		return
	}

	extraBytes, err := json.Marshal(map[string]any{
		"batch": batchName, "schoolEmail": schoolEmail, "mentorName": mentorName,
		"mentorGender": mentorGender, "participants": participants,
		"posterFile": posterFile, "twibbonFile": participants[0]["twibbonFile"],
		"instagramFollowFile": instagramFollowFile, "tiktokFollowFile": tiktokFollowFile,
	})
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memproses data pendaftaran."})
		return
	}

	itemType := "individu"
	teamName, member2, member3 := "", "", ""
	if participantCount > 1 {
		itemType = "kelompok"
		teamName = school
	}
	if participantCount > 1 {
		member2 = memberNames[1]
	}
	if participantCount > 2 {
		member3 = memberNames[2]
	}
	whatsapp := strings.TrimSpace(r.FormValue("whatsapp"))
	paymentMethod := r.FormValue("paymentMethod")
	regID := fmt.Sprintf("REG-%d", time.Now().UnixMilli())
	query := "INSERT INTO registrations (reg_id, user_id, category, item_id, item_name, item_type, price, team_name, member2, member3, full_name, birth_date, domicile, institution, whatsapp, twibbon_file, story_file, follow_file, payment_method, payment_file, extra_json, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULLIF(?, ''), ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')"
	_, err = db.Exec(query,
		regID, userID, category, itemID, itemName, itemType, price, teamName, member2, member3,
		memberNames[0], "", domicile, school, whatsapp, participants[0]["twibbonFile"], posterFile,
		instagramFollowFile, paymentMethod, paymentFile, string(extraBytes),
	)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal menyimpan pendaftaran: " + err.Error()})
		return
	}
	if whatsapp != "" {
		_, _ = db.Exec("UPDATE users SET whatsapp = IF(whatsapp = '', ?, whatsapp) WHERE id = ?", whatsapp, userID)
	}
	writeJSON(w, http.StatusOK, map[string]any{"success": true, "regId": regID})
}

func registrationParticipantCount(category, mode string, defaultCount int) (int, bool) {
	if category != "competition" {
		return defaultCount, true
	}
	if mode != "single" {
		return 0, false
	}
	return defaultCount, true
}

func handleCollectiveRegistration(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]any{"success": false, "message": "Metode permintaan tidak didukung."})
		return
	}
	userID, ok := getSessionUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]any{"success": false, "message": "Sesi login habis."})
		return
	}
	if err := r.ParseMultipartForm(40 << 20); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Ukuran berkas terlalu besar."})
		return
	}

	spreadsheet, err := saveFileWithExtensions(r, "collectiveExcelFile", ".xls", ".xlsx", ".csv")
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": err.Error()})
		return
	}
	if spreadsheet == "" {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Spreadsheet kolektif wajib diunggah."})
		return
	}

	paymentProof, err := saveFileWithExtensions(r, "paymentProof", ".jpg", ".jpeg", ".png", ".pdf")
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": err.Error()})
		return
	}
	if paymentProof == "" {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Bukti pembayaran kolektif wajib diunggah."})
		return
	}

	var email, whatsapp string
	if err := db.QueryRow("SELECT email, COALESCE(whatsapp,'') FROM users WHERE id = ?", userID).Scan(&email, &whatsapp); err != nil {
		log.Printf("Gagal memuat akun pendaftaran kolektif %d: %v", userID, err)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memuat data akun."})
		return
	}
	var institution string
	profileErr := db.QueryRow("SELECT institution FROM user_profiles WHERE user_id = ?", userID).Scan(&institution)
	if profileErr != nil && profileErr != sql.ErrNoRows {
		log.Printf("Gagal memuat profil pendaftaran kolektif %d: %v", userID, profileErr)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memuat profil akun."})
		return
	}

	extraBytes, err := json.Marshal(map[string]string{
		"collectiveExcelFile": spreadsheet,
		"paymentProof":        paymentProof,
	})
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memproses berkas kolektif."})
		return
	}
	regID := fmt.Sprintf("REG-%d", time.Now().UnixMilli())
	query := `INSERT INTO registrations
		(reg_id, user_id, category, item_id, item_name, item_type, price, team_name, member2, member3,
		full_name, birth_date, domicile, institution, whatsapp, twibbon_file, story_file, follow_file,
		payment_method, payment_file, extra_json, status)
		VALUES (?, ?, 'collective', 'collective', 'Pendaftaran Kolektif', 'kelompok', 0,
		'Banyak Tim', '', '', ?, '', '', ?, ?, '', '', '', 'Pembayaran Kolektif', ?, ?, 'Pending')`
	if _, err := db.Exec(query, regID, userID, email, institution, whatsapp, paymentProof, string(extraBytes)); err != nil {
		log.Printf("Gagal menyimpan pendaftaran kolektif akun %d: %v", userID, err)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal menyimpan pendaftaran kolektif."})
		return
	}
	writeJSON(w, http.StatusCreated, map[string]any{"success": true, "regId": regID})
}

func handleSubmitRegister(w http.ResponseWriter, r *http.Request) {
	userID, ok := getSessionUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]any{"success": false, "message": "Sesi login habis."})
		return
	}
	if err := r.ParseMultipartForm(40 << 20); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Ukuran berkas terlalu besar."})
		return
	}
	itemID := r.FormValue("itemId")
	category := r.FormValue("category")
	if category == "competition" || (category == "event" && itemID == "e4") {
		handleStandardRegistration(w, r, userID, category, itemID)
		return
	}
	if category != "event" || !isAvailableEvent(itemID) {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Sub-event ini tidak diselenggarakan."})
		return
	}
	regID := fmt.Sprintf("REG-%d", time.Now().UnixMilli())
	price, _ := strconv.Atoi(r.FormValue("price"))
	paymentMethod := r.FormValue("paymentMethod")
	paymentFile, errPay := saveOptionalFile(r, "paymentProof")
	if errPay != nil || paymentFile == "" {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Bukti pembayaran pendaftaran wajib diunggah."})
		return
	}
	if itemID == "e1" {
		pangkalan := strings.TrimSpace(r.FormValue("gcPangkalan"))
		alamat := strings.TrimSpace(r.FormValue("gcAlamat"))
		gudep := strings.TrimSpace(r.FormValue("gcGudep"))
		regu1 := strings.TrimSpace(r.FormValue("gcRegu1"))
		regu2 := strings.TrimSpace(r.FormValue("gcRegu2"))
		pembina := strings.TrimSpace(r.FormValue("gcPembina"))
		official := strings.TrimSpace(r.FormValue("gcOfficial"))
		whatsapp := strings.TrimSpace(r.FormValue("whatsapp"))
		anggotaRegu1File, e1 := saveOptionalFile(r, "gcAnggotaRegu1File")
		biodataRegu1File, e2 := saveOptionalFile(r, "gcBiodataRegu1File")
		anggotaRegu2File, e3 := saveOptionalFile(r, "gcAnggotaRegu2File")
		biodataRegu2File, e4 := saveOptionalFile(r, "gcBiodataRegu2File")
		biodataPembinaFile, e5 := saveOptionalFile(r, "gcBiodataPembinaFile")
		suratOfficialFile, e6 := saveOptionalFile(r, "gcSuratOfficialFile")
		followFile, e7 := saveOptionalFile(r, "gcFollowProof")
		storyFile, e8 := saveOptionalFile(r, "gcStoryProof")
		twibbon1File, e9 := saveOptionalFile(r, "gcTwibbonRegu1")
		twibbon2File, e10 := saveOptionalFile(r, "gcTwibbonRegu2")
		for _, errCheck := range []error{e1, e2, e3, e4, e5, e6, e7, e8, e9, e10} {
			if errCheck != nil {
				writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": errCheck.Error()})
				return
			}
		}
		if pangkalan == "" || regu1 == "" || anggotaRegu1File == "" || biodataRegu1File == "" ||
			biodataPembinaFile == "" || suratOfficialFile == "" || followFile == "" || storyFile == "" || twibbon1File == "" {
			writeJSON(w, http.StatusBadRequest, map[string]any{
				"success": false,
				"message": "Mohon lengkapi seluruh data dan berkas wajib untuk Regu 1, Pembina, Official, dan Bukti Sosmed.",
			})
			return
		}
		extraMap := map[string]string{
			"pangkalan":          pangkalan,
			"alamatPangkalan":    alamat,
			"gugusDepan":         gudep,
			"regu1":              regu1,
			"regu2":              regu2,
			"anggotaRegu1File":   anggotaRegu1File,
			"biodataRegu1File":   biodataRegu1File,
			"anggotaRegu2File":   anggotaRegu2File,
			"biodataRegu2File":   biodataRegu2File,
			"pembina":            pembina,
			"biodataPembinaFile": biodataPembinaFile,
			"official":           official,
			"suratOfficialFile":  suratOfficialFile,
			"twibbonRegu2File":   twibbon2File,
		}
		extraBytes, err := json.Marshal(extraMap)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memproses data pendaftaran."})
			return
		}

		queryGC := "INSERT INTO registrations (reg_id, user_id, category, item_id, item_name, item_type, price, team_name, full_name, domicile, institution, whatsapp, twibbon_file, story_file, follow_file, payment_method, payment_file, extra_json, status) VALUES (?, ?, 'event', 'e1', 'GALANG CERIA', 'kelompok', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')"
		_, err = db.Exec(queryGC,
			regID, userID, price, regu1, pembina, alamat, pangkalan, whatsapp,
			twibbon1File, storyFile, followFile, paymentMethod, paymentFile, string(extraBytes),
		)

		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal menyimpan Galang Ceria: " + err.Error()})
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"success": true, "regId": regID})
		return
	}
	twibbonFile, _ := saveOptionalFile(r, "twibbonProof")
	storyFile, _ := saveOptionalFile(r, "storyProof")
	followFile, _ := saveOptionalFile(r, "followProof")
	if twibbonFile == "" || storyFile == "" || followFile == "" {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Semua bukti twibbon, instastory, dan follow wajib diunggah."})
		return
	}
	whatsapp := strings.TrimSpace(r.FormValue("whatsapp"))
	queryStd := "INSERT INTO registrations (reg_id, user_id, category, item_id, item_name, item_type, price, team_name, member2, member3, full_name, birth_date, domicile, institution, whatsapp, twibbon_file, story_file, follow_file, payment_method, payment_file, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')"
	_, err := db.Exec(queryStd,
		regID, userID, r.FormValue("category"), itemID, r.FormValue("itemName"),
		r.FormValue("itemType"), price, strings.TrimSpace(r.FormValue("teamName")),
		strings.TrimSpace(r.FormValue("member2")), strings.TrimSpace(r.FormValue("member3")),
		strings.TrimSpace(r.FormValue("fullName")), r.FormValue("birthDate"),
		strings.TrimSpace(r.FormValue("domicile")), strings.TrimSpace(r.FormValue("institution")),
		whatsapp, twibbonFile, storyFile, followFile, paymentMethod, paymentFile,
	)

	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal menyimpan pendaftaran: " + err.Error()})
		return
	}
	_, _ = db.Exec("UPDATE users SET whatsapp = IF(whatsapp = '', ?, whatsapp) WHERE id = ?", whatsapp, userID)
	writeJSON(w, http.StatusOK, map[string]any{"success": true, "regId": regID})
}

func isAvailableEvent(itemID string) bool {
	return itemID == "e1" || itemID == "e4"
}

func handleUpdateProfile(w http.ResponseWriter, r *http.Request) {
	userID, ok := getSessionUserID(r)
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]any{"success": false, "message": "Belum login."})
		return
	}
	if err := r.ParseMultipartForm(5 << 20); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Data profil tidak valid."})
		return
	}
	email := strings.ToLower(strings.TrimSpace(r.FormValue("email")))
	whatsapp := strings.TrimSpace(r.FormValue("whatsapp"))
	institution := strings.TrimSpace(r.FormValue("institution"))
	provinceCode := strings.TrimSpace(r.FormValue("provinceCode"))
	province := strings.TrimSpace(r.FormValue("province"))
	city := strings.TrimSpace(r.FormValue("city"))
	password := r.FormValue("password")
	if !strings.Contains(email, "@") {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Format email tidak valid."})
		return
	}
	if whatsapp == "" || len(whatsapp) > 50 || institution == "" || len(institution) > 255 ||
		len(provinceCode) > 12 || province == "" || len(province) > 120 || city == "" || len(city) > 120 {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Nomor HP, institusi, provinsi, dan kota wajib diisi."})
		return
	}

	tx, err := db.Begin()
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal memulai perubahan profil."})
		return
	}
	defer tx.Rollback()

	var hashBytes []byte
	if password != "" {
		if len(password) < 6 {
			writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Password baru minimal 6 karakter."})
			return
		}
		hashBytes, err = bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal mengamankan password baru."})
			return
		}
	}

	if password != "" {
		_, err = tx.Exec("UPDATE users SET email = ?, whatsapp = ?, password = ? WHERE id = ?", email, whatsapp, string(hashBytes), userID)
	} else {
		_, err = tx.Exec("UPDATE users SET email = ?, whatsapp = ? WHERE id = ?", email, whatsapp, userID)
	}
	if err != nil {
		log.Printf("Gagal memperbarui akun %d: %v", userID, err)
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "message": "Email sudah dipakai atau gagal disimpan."})
		return
	}
	_, err = tx.Exec(
		`INSERT INTO user_profiles (user_id, institution, province_code, province, city)
		VALUES (?, ?, ?, ?, ?)
		ON DUPLICATE KEY UPDATE institution = VALUES(institution), province_code = VALUES(province_code),
		province = VALUES(province), city = VALUES(city)`,
		userID, institution, provinceCode, province, city,
	)
	if err != nil {
		log.Printf("Gagal memperbarui profil pengguna %d: %v", userID, err)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal menyimpan data profil."})
		return
	}
	if err = tx.Commit(); err != nil {
		log.Printf("Gagal menyelesaikan perubahan profil pengguna %d: %v", userID, err)
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "message": "Gagal menyelesaikan perubahan profil."})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"success": true})
}
func handleLogout(w http.ResponseWriter, r *http.Request) {
	if cookie, err := r.Cookie("mbf18_session"); err == nil {
		sessMu.Lock()
		delete(sessions, cookie.Value)
		sessMu.Unlock()
	}
	http.SetCookie(w, &http.Cookie{Name: "mbf18_session", Value: "", Path: "/", MaxAge: -1})
	http.Redirect(w, r, "/login.html", http.StatusSeeOther)
}
