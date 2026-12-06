package main

import (
	"strings"
	"testing"
	"time"
)

func TestCompetitionBatchPrice(t *testing.T) {
	wib := time.FixedZone("WIB", 7*60*60)
	tests := []struct {
		name      string
		itemID    string
		now       time.Time
		wantPrice int
		wantBatch string
		wantOpen  bool
	}{
		{"before opening", "c4", time.Date(2026, time.November, 30, 23, 59, 59, 0, wib), 0, "", false},
		{"batch 1 standard", "c4", time.Date(2026, time.December, 1, 0, 0, 0, 0, wib), 70000, "Batch 1", true},
		{"batch 1 IRHAMNA", "c1", time.Date(2026, time.December, 15, 12, 0, 0, 0, wib), 90000, "Batch 1", true},
		{"batch 2 OCIANS", "c2", time.Date(2027, time.January, 1, 0, 0, 0, 0, wib), 120000, "Batch 2", true},
		{"batch 3 ERUDITE", "c3", time.Date(2027, time.February, 1, 0, 0, 0, 0, wib), 115000, "Batch 3", true},
		{"last batch day", "c2", time.Date(2027, time.March, 15, 23, 59, 59, 0, wib), 135000, "Batch 3", true},
		{"after closing", "c4", time.Date(2027, time.March, 16, 0, 0, 0, 0, wib), 0, "", false},
		{"unknown competition", "unknown", time.Date(2026, time.December, 1, 0, 0, 0, 0, wib), 0, "", false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			gotPrice, gotBatch, gotOpen := competitionBatchPrice(tt.itemID, tt.now)
			if gotPrice != tt.wantPrice || gotBatch != tt.wantBatch || gotOpen != tt.wantOpen {
				t.Fatalf("competitionBatchPrice() = (%d, %q, %t), want (%d, %q, %t)",
					gotPrice, gotBatch, gotOpen, tt.wantPrice, tt.wantBatch, tt.wantOpen)
			}
		})
	}
}

func TestCompetitionDetailsParticipantCounts(t *testing.T) {
	tests := []struct {
		itemID string
		want   int
	}{
		{"c1", 2},
		{"c2", 3},
		{"c3", 2},
		{"c8", 3},
		{"c4", 1},
	}

	for _, tt := range tests {
		_, got, ok := competitionDetails(tt.itemID)
		if !ok || got != tt.want {
			t.Errorf("competitionDetails(%q) participant count = %d, valid = %t; want %d, true",
				tt.itemID, got, ok, tt.want)
		}
	}
}

func TestRegistrationParticipantCount(t *testing.T) {
	tests := []struct {
		name        string
		category    string
		mode        string
		defaultWant int
		wantCount   int
		wantValid   bool
	}{
		{"one single entry keeps team participant count", "competition", "single", 3, 3, true},
		{"competition requires mode", "competition", "", 2, 0, false},
		{"event keeps configured participants", "event", "", 3, 3, true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			gotCount, gotValid := registrationParticipantCount(tt.category, tt.mode, tt.defaultWant)
			if gotCount != tt.wantCount || gotValid != tt.wantValid {
				t.Fatalf("registrationParticipantCount() = (%d, %t), want (%d, %t)",
					gotCount, gotValid, tt.wantCount, tt.wantValid)
			}
		})
	}
}

func TestIsAvailableEvent(t *testing.T) {
	tests := []struct {
		itemID string
		want   bool
	}{
		{"e1", true},
		{"e4", true},
		{"e2", false},
		{"e3", false},
		{"unknown", false},
	}
	for _, tt := range tests {
		if got := isAvailableEvent(tt.itemID); got != tt.want {
			t.Errorf("isAvailableEvent(%q) = %t, want %t", tt.itemID, got, tt.want)
		}
	}
}

func TestValidateAccountRegistration(t *testing.T) {
	tests := []struct {
		name            string
		email           string
		password        string
		confirmPassword string
		whatsapp        string
		institution     string
		provinceCode    string
		province        string
		city            string
		wantError       bool
	}{
		{"valid typed profile", "peserta@example.com", "secret1", "secret1", "08123456789", "SMP Negeri", "", "Jawa Timur", "Kota Surabaya", false},
		{"password mismatch", "peserta@example.com", "secret1", "secret2", "08123456789", "SMP Negeri", "", "Jawa Timur", "Kota Surabaya", true},
		{"missing city", "peserta@example.com", "secret1", "secret1", "08123456789", "SMP Negeri", "", "Jawa Timur", "", true},
		{"password too long", "peserta@example.com", strings.Repeat("x", 73), strings.Repeat("x", 73), "08123456789", "SMP Negeri", "35", "Jawa Timur", "Kota Surabaya", true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := validateAccountRegistration(tt.email, tt.password, tt.confirmPassword, tt.whatsapp, tt.institution, tt.provinceCode, tt.province, tt.city)
			if (got != "") != tt.wantError {
				t.Fatalf("validateAccountRegistration() error = %q, wantError %t", got, tt.wantError)
			}
		})
	}
}
