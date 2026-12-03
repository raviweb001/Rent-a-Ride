# Rent-a-Ride – Affordable Car Rental Platform

A complete **static** car rental website built with HTML5, CSS3 and vanilla JavaScript. Data is stored in the browser's LocalStorage. No backend, no build step, no API keys.

## How to run
1. Unzip the folder `Rent-a-Ride`.
2. Double-click `index.html` (or right-click → Open with → Google Chrome).
3. Done. Works offline.

## Pages
| File | Purpose |
|---|---|
| index.html | Home: hero, search, featured cars, why us, how it works, testimonials, FAQ |
| cars.html | Listing with search, category/price/fuel/transmission filters and sorting |
| car-details.html?id=swift | Gallery, specs, reviews, Book Now |
| booking.html | Booking form → demo payment → confirmation |
| login.html / register.html | Demo authentication |
| my-bookings.html | Profile, booking history, view details, cancel |
| contact.html | Contact form with validation |

## Features
- Responsive navigation, back-to-top, smooth scrolling, toast notifications, modals, skeleton loading and empty states
- 9 Indian cars (Swift, Wagon R, Baleno, Dzire, Grand i10 Nios, Aura, Tiago, Punch, Ertiga) with built-in SVG illustrations (no broken images)
- Booking: date validation (no past dates, return after pickup, max 30 days), automatic duration and price (+5% sample GST), double-booking prevention for the same car
- Demo payment: random reference like `RAR-7K2M9XQA`, confirmation page, printable receipt. **Demo Payment Only – No Real Money Charged.** No card/CVV/UPI details are collected.
- Customer account: register, login, profile, booking history (persists after refresh), booking details modal, demo cancellation
- Reviews and ratings (sample data + your own reviews), FAQ accordion

## LocalStorage keys
`rar_users`, `rar_session`, `rar_bookings`, `rar_reviews`, `rar_messages`, `rar_search`, `rar_draft`. Clear them from Chrome DevTools → Application → Local Storage to reset the demo.

## Limitations
- **Authentication is frontend-only and NOT secure.** Passwords are only base64-encoded in LocalStorage. Never use real passwords.
- Bookings, users and messages exist only in the current browser; there is no server, email or SMS.
- Payment is simulated; no real transaction happens.
- Availability checks only see bookings made in the same browser.
- Car images are generated illustrations, not real photographs. Prices, locations, phone numbers and reviews are sample data.
