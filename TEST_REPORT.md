# Test Execution & Coverage Report

**Date**: 2026-12-12  
**Project**: EventHub — Event Ticket Booking System (Incubyte TDD Kata)

---

## Summary

| Suite | Framework | Database / Environment | Result | Coverage / Build |
|---|---|---|---|---|
| **Backend API** | `pytest` 8.3.4 + `httpx` | Real PostgreSQL (`event_booking_test`) | **49 passed, 0 failed** | **97% statement coverage** (604 stmts, 17 missed) |
| **Frontend SPA** | `Vitest` 2.1.9 + React Testing Library | `jsdom` | **9 test files passed, 24 passed, 0 failed** | `tsc -b && vite build` passed (0 errors) |

---

## 1. Backend Test Suite (`pytest --cov=app --cov-report=term-missing`)

```text
============================= test session starts =============================
platform win32 -- Python 3.13.2, pytest-8.3.4, pluggy-1.7.0
rootdir: D:\incubyte\backend
configfile: pytest.ini
plugins: anyio-4.16.0, cov-6.0.0
collected 49 items

tests/integration/test_add_seats.py::test_add_seats_requires_admin_role PASSED [  2%]
tests/integration/test_add_seats.py::test_add_seats_increases_seats_available_for_admin PASSED [  4%]
tests/integration/test_add_seats.py::test_add_seats_rejects_invalid_seat_counts PASSED [  6%]
tests/integration/test_add_seats.py::test_add_seats_returns_404_when_event_missing PASSED [  8%]
tests/integration/test_auth.py::test_register_user_succeeds_and_hides_password PASSED [ 10%]
tests/integration/test_auth.py::test_register_rejects_duplicate_email_case_insensitive PASSED [ 12%]
tests/integration/test_auth.py::test_register_always_assigns_user_role_even_if_admin_requested PASSED [ 14%]
tests/integration/test_auth.py::test_register_rejects_invalid_inputs PASSED [ 16%]
tests/integration/test_auth.py::test_login_returns_jwt_and_user_for_valid_credentials PASSED [ 18%]
tests/integration/test_auth.py::test_login_rejects_wrong_password PASSED [ 20%]
tests/integration/test_auth.py::test_login_rejects_unknown_email PASSED  [ 22%]
tests/integration/test_auth.py::test_get_me_requires_valid_bearer_token PASSED [ 24%]
tests/integration/test_auth.py::test_require_admin_guard_allows_only_admins PASSED [ 26%]
tests/integration/test_bookings.py::test_book_tickets_requires_authentication PASSED [ 28%]
tests/integration/test_bookings.py::test_book_tickets_decrements_seats_and_snapshots_price PASSED [ 30%]
tests/integration/test_bookings.py::test_book_tickets_rejects_invalid_counts_without_changing_seats PASSED [ 32%]
tests/integration/test_bookings.py::test_book_tickets_rejects_past_event_and_missing_event PASSED [ 34%]
tests/integration/test_bookings.py::test_get_my_bookings_requires_authentication PASSED [ 36%]
tests/integration/test_bookings.py::test_get_my_bookings_returns_only_current_users_bookings PASSED [ 38%]
tests/integration/test_bookings.py::test_cancel_booking_marks_cancelled_and_restores_seats PASSED [ 40%]
tests/integration/test_bookings.py::test_cancel_booking_cannot_cancel_twice PASSED [ 42%]
tests/integration/test_bookings.py::test_cancel_booking_forbidden_for_other_user_even_admin PASSED [ 44%]
tests/integration/test_bookings.py::test_cancel_booking_rejected_after_event_start_and_404_when_missing PASSED [ 46%]
tests/integration/test_event_search.py::test_search_events_requires_authentication PASSED [ 48%]
tests/integration/test_event_search.py::test_search_events_by_name_and_venue PASSED [ 51%]
tests/integration/test_event_search.py::test_search_events_by_category_and_price_range PASSED [ 53%]
tests/integration/test_event_search.py::test_search_events_by_date_range_and_combined_filters PASSED [ 55%]
tests/integration/test_event_search.py::test_search_events_rejects_invalid_ranges PASSED [ 57%]
tests/integration/test_events.py::test_create_event_requires_admin_role PASSED [ 59%]
tests/integration/test_events.py::test_create_event_succeeds_for_admin PASSED [ 61%]
tests/integration/test_events.py::test_create_event_rejects_duplicate_event_code PASSED [ 63%]
tests/integration/test_events.py::test_create_event_rejects_negative_price_or_seats PASSED [ 65%]
tests/integration/test_events.py::test_create_event_rejects_past_date PASSED [ 67%]
tests/integration/test_events.py::test_list_upcoming_events_requires_authentication PASSED [ 69%]
tests/integration/test_events.py::test_list_upcoming_events_excludes_past_events_and_sorts_chronologically PASSED [ 71%]
tests/integration/test_events.py::test_update_event_succeeds_for_admin_and_allows_same_code PASSED [ 73%]
tests/integration/test_events.py::test_update_event_rejects_duplicate_code_of_another_event PASSED [ 75%]
tests/integration/test_events.py::test_update_event_requires_admin_and_returns_404_when_missing PASSED [ 77%]
tests/integration/test_events.py::test_delete_event_succeeds_for_admin_and_removes_event PASSED [ 79%]
tests/integration/test_events.py::test_delete_event_requires_admin_and_returns_404_when_missing PASSED [ 81%]
tests/integration/test_health.py::test_health_check_returns_ok PASSED    [ 83%]
tests/integration/test_health.py::test_postgresql_test_session_executes_query PASSED [ 85%]
tests/integration/test_seed.py::test_seed_database_creates_admin_and_sample_events_idempotently PASSED [ 87%]
tests/unit/test_security.py::test_hash_password_returns_bcrypt_hash_not_plaintext PASSED [ 89%]
tests/unit/test_security.py::test_verify_password_accepts_matching_password PASSED [ 91%]
tests/unit/test_security.py::test_verify_password_rejects_incorrect_password PASSED [ 93%]
tests/unit/test_security.py::test_create_and_decode_access_token_roundtrip PASSED [ 95%]
tests/unit/test_security.py::test_decode_access_token_rejects_expired_token PASSED [ 97%]
tests/unit/test_security.py::test_decode_access_token_rejects_tampered_token PASSED [100%]

---------- coverage: platform win32, python 3.13.2-final-0 -----------
Name                                     Stmts   Miss  Cover   Missing
----------------------------------------------------------------------
app\api\deps.py                             25      1    96%   32
app\api\routes\auth.py                      21      0   100%
app\api\routes\bookings.py                  28      0   100%
app\api\routes\events.py                    34      0   100%
app\core\config.py                          18      0   100%
app\core\database.py                        13      4    69%   21-25
app\core\exceptions.py                      20      0   100%
app\core\security.py                        26      1    96%   61
app\main.py                                 23      0   100%
app\models\__init__.py                       4      0   100%
app\models\booking.py                       22      0   100%
app\models\event.py                         17      0   100%
app\models\user.py                          16      0   100%
app\repositories\booking_repository.py      29      0   100%
app\repositories\event_repository.py        51      0   100%
app\repositories\user_repository.py         17      0   100%
app\schemas\auth.py                         27      0   100%
app\schemas\booking.py                      18      0   100%
app\schemas\event.py                        56      3    95%   25, 45, 48
app\seed.py                                 30      6    80%   102-107, 111
app\services\auth_service.py                19      0   100%
app\services\booking_service.py             48      1    98%   66
app\services\event_service.py               42      1    98%   79
----------------------------------------------------------------------
TOTAL                                      604     17    97%

======================= 49 passed, 1 warning in 39.75s ========================
```

---

## 2. Frontend Test Suite & Build (`npm run test && npm run build`)

 ```text
> vitest run

 ✓ src/tests/NavigationUX.test.tsx (3 tests) 752ms
   ✓ Navigation Scroll & Favicon UX > scrolls to top when navigating between routes (e.g. View Event) 396ms
   ✓ Navigation Scroll & Favicon UX > scrolls to top when clicking Discover or EventHub brand in Navbar 350ms
 ✓ src/tests/MyBookingsPage.test.tsx (1 test) 1053ms
   ✓ MyBookingsPage > shows Cancel button only for confirmed future bookings, renders tabs, and cancels on click 1048ms
 ✓ src/tests/DesignSystem.test.tsx (5 tests) 1465ms
   ✓ Design System & Navigation > toggles saved events in WishlistContext and persists to localStorage 595ms
   ✓ Design System & Navigation > renders user navigation links for standard users and focused admin navigation for admins 671ms
 ✓ src/tests/AuthPages.test.tsx (5 tests) 3981ms
   ✓ Frontend Authentication Flows > submits login form, stores token, and navigates to dashboard 1718ms
   ✓ Frontend Authentication Flows > redirects admin users directly to /admin studio on login 790ms
   ✓ Frontend Authentication Flows > validates password length on registration and submits valid form 1300ms
 ✓ src/tests/AdminPage.test.tsx (3 tests) 6692ms
   ✓ AdminPage > provides Admin search/filters, KPIs, create/edit/add-seats, and safe delete confirmation 4912ms
   ✓ AdminPage > switches cleanly between dedicated Admin tabs (Events & Inventory, Seat Capacity, Analytics & Schedule) 498ms
   ✓ AdminPage > prevents adding an event for a past date and shows validation error 1278ms
 ✓ src/tests/App.test.tsx (1 test) 236ms
 ✓ src/tests/Currency.test.tsx (2 tests) 421ms
   ✓ INR Rupee Currency Formatting > displays Rupee symbol instead of Dollar across EventCard, Ticket3DVisual, BookingModal, and AdminEventModal 361ms
 ✓ src/tests/EventDetailsPage.test.tsx (1 test) 1193ms
   ✓ EventDetailsPage & Multi-Step Booking Confirmation > renders event details, similar events, and displays digital pass after booking 1189ms
 ✓ src/tests/EventsDashboard.test.tsx (3 tests) 3394ms
   ✓ EventsDashboardPage > renders hero headline, events, and disables Book button for sold out or started events 969ms
   ✓ EventsDashboardPage > allows saving an event to wishlist and booking tickets through modal 898ms
   ✓ EventsDashboardPage > searches events via filters and Explore Categories cards, and switches grid/list view 1523ms

 Test Files  9 passed (9)
      Tests  24 passed (24)
   Duration  40.18s

> tsc -b && vite build
✓ 2115 modules transformed.
✓ built in 21.57s
```
