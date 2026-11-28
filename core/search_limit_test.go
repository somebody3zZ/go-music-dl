package core

import "testing"

func TestSearchFetchLimit(t *testing.T) {
	cases := []struct {
		pageSize int
		want     int
	}{
		{pageSize: -10, want: DefaultSearchLimit},
		{pageSize: 0, want: DefaultSearchLimit},
		{pageSize: 10, want: DefaultSearchLimit},
		{pageSize: DefaultSearchLimit, want: DefaultSearchLimit},
		{pageSize: 50, want: 50},
		{pageSize: MaxSearchLimit, want: MaxSearchLimit},
		{pageSize: MaxSearchLimit + 1, want: MaxSearchLimit},
		{pageSize: 500, want: MaxSearchLimit},
	}
	for _, tc := range cases {
		if got := SearchFetchLimit(tc.pageSize); got != tc.want {
			t.Fatalf("SearchFetchLimit(%d) = %d, want %d", tc.pageSize, got, tc.want)
		}
	}
}
