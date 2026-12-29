# OFFSCRIPT Screenshot Review

Captured from the local OFFSCRIPT application at `http://localhost:3000`.

## Summary

- Desktop: 50 screenshots
- Mobile: 50 screenshots
- Total: 100 screenshots
- Desktop target: 1440 × 900
- Mobile target: 390 × 844

Full-page captures may exceed the target height for long pages. Viewport captures are 1440 × 900 or 390 × 844.

## Desktop and mobile page captures

| Page / route                                         | Desktop                                                                              | Mobile                                                                             |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Guest Home `/`                                       | `desktop/home-guest.webp`, plus `desktop/home-guest-viewport.webp`                   | `mobile/home-guest.webp`, plus `mobile/home-guest-viewport.webp`                   |
| Member Home `/`                                      | `desktop/home-member.webp`, plus `desktop/home-member-viewport.webp`                 | `mobile/home-member.webp`, plus `mobile/home-member-viewport.webp`                 |
| For You Home `/home`                                  | `desktop/for-you.webp`                                                              | `mobile/for-you.webp`                                                              |
| Following `/` (member feed)                          | `desktop/following.webp`, plus `desktop/following-viewport.webp`                     | `mobile/following.webp`, plus `desktop/following-viewport.webp`                    |
| Discover `/home`                                     | `desktop/discover.webp`, plus `desktop/discover-viewport.webp`                       | `mobile/discover.webp`, plus `mobile/discover-viewport.webp`                       |
| Expanded Discover story                              | `desktop/discover-story-expanded.webp`                                                | `mobile/discover-story-expanded.webp`                                              |
| Explore `/explore`                                   | `desktop/explore.webp`, plus `desktop/explore-viewport.webp`                         | `mobile/explore.webp`, plus `mobile/explore-viewport.webp`                         |
| Explore Movies `/explore/movies`                     | `desktop/explore-movies.webp`, plus `desktop/explore-movies-viewport.webp`           | `mobile/explore-movies.webp`, plus `mobile/explore-movies-viewport.webp`           |
| Explore TV Shows `/explore/shows`                    | `desktop/explore-tv-shows.webp`, plus `desktop/explore-tv-shows-viewport.webp`       | `mobile/explore-tv-shows.webp`, plus `mobile/explore-tv-shows-viewport.webp`       |
| Explore People `/explore/people`                     | `desktop/explore-people.webp`, plus `desktop/explore-people-viewport.webp`           | `mobile/explore-people.webp`, plus `mobile/explore-people-viewport.webp`           |
| Explore Collections `/explore/collections`           | `desktop/explore-collections.webp`, plus `desktop/explore-collections-viewport.webp` | `mobile/explore-collections.webp`, plus `mobile/explore-collections-viewport.webp` |
| Talk `/conversations`                                | `desktop/talk-viewport.webp`                                                         | `mobile/talk-viewport.webp`                                                        |
| Conversation detail `/conversations/kid-ending`      | `desktop/conversation-detail.webp`, plus `desktop/conversation-detail-viewport.webp` | `mobile/conversation-detail.webp`, plus `mobile/conversation-detail-viewport.webp` |
| Movie detail `/film/nosferatu`                       | `desktop/movie-detail.webp`                                                          | `mobile/movie-detail.webp`                                                         |
| TV show detail `/series/sherlock`                    | `desktop/tv-show-detail.webp`                                                        | `mobile/tv-show-detail.webp`                                                       |
| Industry person `/people/mark-gatiss`                | `desktop/industry-person-profile.webp`                                               | `mobile/industry-person-profile.webp`                                              |
| Member profile `/members/maro.k`                     | `desktop/member-profile.webp`                                                        | `mobile/member-profile.webp`                                                       |
| Search results `/search?q=Nosferatu`                 | `desktop/search-results.webp`                                                        | `mobile/search-results.webp`                                                       |
| Collection detail `/collections/the-slow-burn-shelf` | `desktop/collection-detail.webp`                                                     | `mobile/collection-detail.webp`                                                    |
| Feature detail `/features/slowburn`                  | `desktop/feature-detail.webp`                                                        | `mobile/feature-detail.webp`                                                       |
| Library watchlist `/library/watchlist`               | `desktop/library-watchlist.webp`, plus `desktop/library-watchlist-viewport.webp`     | `mobile/library-watchlist.webp`, plus `mobile/library-watchlist-viewport.webp`     |
| Notifications `/notifications`                       | `desktop/notifications.webp`, plus `desktop/notifications-viewport.webp`             | `mobile/notifications.webp`, plus `mobile/notifications-viewport.webp`             |
| Settings Account `/settings/account`                 | `desktop/settings-account.webp`, plus `desktop/settings-account-viewport.webp`       | `mobile/settings-account.webp`, plus `mobile/settings-account-viewport.webp`       |
| Profile `/profile`                                   | `desktop/profile.webp`, plus `desktop/profile-viewport.webp`                         | `mobile/profile.webp`, plus `mobile/profile-viewport.webp`                         |
| Auth login `/auth?mode=login`                        | `desktop/auth-login.webp`                                                            | `mobile/auth-login.webp`                                                           |
| Auth signup `/auth/signup`                           | `desktop/auth-signup.webp`                                                           | `mobile/auth-signup.webp`                                                          |
| Auth forgot password `/auth/forgot`                  | `desktop/auth-forgot.webp`                                                           | `mobile/auth-forgot.webp`                                                          |
| Onboarding 1 `/onboarding/1`                         | `desktop/onboarding-1.webp`                                                          | `mobile/onboarding-1.webp`                                                         |
| Edit profile `/profile/edit`                         | `desktop/edit-profile.webp`                                                          | `mobile/edit-profile.webp`                                                         |
| Edit My Best `/profile/edit-mybest`                  | `desktop/edit-my-best.webp`                                                          | `mobile/edit-my-best.webp`                                                         |

## Additional interaction states

- `state-explore-movies-filters.webp`
- `state-explore-tv-filters.webp`
- `state-explore-collections-filters.webp`
- `state-explore-people-industry.webp`
- `state-search-results-nosferatu.webp`
- `state-profile-menu.webp`

Each interaction state has desktop and mobile versions.

## Capture notes

- Images and page content were allowed to settle before capture.
- Long pages include both full-page and initial-viewport captures where useful.
- Private/authenticated prototype routes were opened with the prototype member state; auth pages remained guest-facing.
- Browser/session behavior and runtime warnings may appear in Next.js dev overlays or console logs if they occur during navigation.

## Pages or states not captured

- No additional implemented route was identified beyond the representatives listed above.
- Seasons and episodes are implemented route types, but representative season/episode pages were not included in this capture pass.
- `/people` redirects to `/explore/people` and was represented by the destination.
- `/library` redirects or defaults to a library tab and was represented by `/library/watchlist`.
- Some optional dialogs/dropdowns may not be represented by the listed interaction-state captures if a route did not expose them reliably in the prototype state.

## Source/worktree note

The review page embeds every screenshot directly as base64, so it can be opened without a running application.
