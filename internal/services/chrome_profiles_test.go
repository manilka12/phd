package services

import "testing"

func TestChromeProfilesFromLocalStateBytes(t *testing.T) {
	profiles, err := chromeProfilesFromLocalStateBytes([]byte(`{
		"profile": {
			"info_cache": {
				"Profile 1": {"name": "Work", "user_name": "work@example.com"},
				"Default": {"name": "Personal", "user_name": "me@example.com"},
				"System Profile": {"name": "Hidden", "is_omitted_from_profile_list": true}
			}
		}
	}`), `C:\Users\temp\AppData\Local\Google\Chrome\User Data`)
	if err != nil {
		t.Fatalf("chromeProfilesFromLocalStateBytes() error = %v", err)
	}
	if len(profiles) != 2 {
		t.Fatalf("profile count = %d, want 2", len(profiles))
	}
	if profiles[0].ProfileDir != "Default" {
		t.Fatalf("first profile = %q, want Default", profiles[0].ProfileDir)
	}
	if profiles[1].Name != "Work" || profiles[1].Email != "work@example.com" {
		t.Fatalf("profile parse mismatch: %#v", profiles[1])
	}
}
