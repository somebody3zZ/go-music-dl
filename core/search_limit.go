package core

const (
	// DefaultSearchLimit 是单次搜索每个音源默认拉取的歌曲数。
	DefaultSearchLimit = 30
	// MaxSearchLimit 是单次搜索每个音源最多拉取的歌曲数；再大也不会继续翻页。
	MaxSearchLimit = 100
)

// SearchFetchLimit 把一页要显示的条数换算成每个音源实际拉取的条数：
// 至少保证能填满一页（不足 30 按 30 算），但不超过单次可取的上限。
func SearchFetchLimit(pageSize int) int {
	switch {
	case pageSize < DefaultSearchLimit:
		return DefaultSearchLimit
	case pageSize > MaxSearchLimit:
		return MaxSearchLimit
	default:
		return pageSize
	}
}
