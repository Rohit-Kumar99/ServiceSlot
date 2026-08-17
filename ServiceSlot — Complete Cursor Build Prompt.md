# SERVICesLOT — SERVICE CENTER APPOINTMENT & QUEUE MANAGEMENT SYSTEM

## MASTER BUILD SPECIFICATION FOR CURSOR

You are acting as the **primary software engineer and implementation agent** for this project.

Build the complete application described below inside the existing project root.

The project root will already be created by me and will be named:

```text
serviceslot/
```

You must create the complete frontend, backend, database models, API, authentication, UI, validation, business logic, seed/demo data, and documentation required by this specification.

This is a **junior-level portfolio project**, not an enterprise system.

The goal is to demonstrate that I can build a real full-stack business application using React, Node.js, Express, and MongoDB while solving a meaningful backend problem involving **availability, appointment conflicts, technician schedules, service workflows, and queue management**.

Do NOT turn this into a generic Calendly clone.

Do NOT add random features simply to make the project appear larger.

Do NOT add technologies that are not required.

Do NOT generate fake functionality just to make the UI look impressive.

The application must be coherent from database → API → frontend → user workflow.

---

# 1. PROJECT IDENTITY

## Project name

**ServiceSlot**

## Product type

Service-center appointment and queue management application.

## Business context

ServiceSlot is designed for a **small laptop/computer repair and service center**.

The business receives customers who need services such as:

- Laptop diagnostics
- Screen replacement
- Battery replacement
- Keyboard replacement
- Operating-system installation
- Software troubleshooting
- Cleaning/maintenance
- Hardware repair
- General technical inspection

The business has:

- customers
- technicians
- services
- working hours
- appointments
- service requests
- walk-in customers
- an operational queue

The application helps the business manage appointments and daily service operations without relying on notebooks, WhatsApp messages, spreadsheets, or manually maintained schedules.

---

# 2. THE REAL-WORLD PROBLEM

Small repair/service businesses often manage appointments informally.

Typical problems include:

- two customers being assigned to the same technician at the same time
- customers not knowing available service times
- technicians having unclear schedules
- appointment changes being tracked manually
- walk-in customers disrupting scheduled work
- staff having no unified view of the day's workload
- customers waiting without knowing their queue position
- no clear distinction between booked, arrived, in-service, completed, cancelled, or no-show appointments

ServiceSlot solves this by providing a centralized system for:

```text
Service
    ↓
Technician availability
    ↓
Appointment booking
    ↓
Customer check-in
    ↓
Daily queue
    ↓
Service execution
    ↓
Completion
```

The central engineering challenge is:

> **A time slot assigned to a technician must not be double-booked, and the frontend must accurately represent availability and appointment state.**

---

# 3. PROJECT POSITIONING

This project is intentionally **smaller than StockFlow**.

It is NOT intended to demonstrate:

- enterprise architecture
- microservices
- distributed systems
- payment processing
- accounting
- inventory management
- complicated notifications infrastructure
- AI
- real-time distributed messaging
- Kubernetes
- Kafka
- Redis
- GraphQL
- complex cloud architecture

The project should demonstrate:

- React
- Node.js
- Express
- MongoDB
- Mongoose
- REST APIs
- authentication
- role-based authorization
- validation
- business rules
- scheduling
- conflict prevention
- queue management
- responsive frontend engineering
- API integration
- clean UI architecture

---

# 4. CORE USERS AND ROLES

Use four roles.

## 4.1 Customer

A customer can:

- create an account
- log in
- maintain profile information
- add/manage their devices
- view available services
- view available appointment slots
- book an appointment
- view their appointments
- cancel an eligible appointment
- request/reschedule an appointment
- view appointment status
- check in when appropriate
- view queue position when checked in
- view completed service history

Customers must never see administrative data belonging to other customers.

---

# 4.2 Receptionist

Receptionists manage day-to-day service-center operations.

They can:

- view customers
- create customers manually for walk-ins
- register customer devices
- create appointments
- reschedule appointments
- cancel appointments
- check customers in
- create walk-in service requests
- place walk-ins into the queue
- view today's appointments
- view technician schedules
- assign/reassign eligible technicians
- update appointment workflow states
- view queue
- mark a customer as no-show
- call the next customer

---

# 4.3 Technician

Technicians can:

- view their own schedule
- view assigned appointments
- view customer/device details relevant to a job
- see the service requested
- mark a job as started
- mark a job as completed
- add service notes
- mark themselves unavailable where allowed
- see their daily queue/workload

Technicians must not have receptionist/admin permissions.

A technician should not be able to freely modify system-level configuration.

---

# 4.4 Admin

Admin can:

- manage users
- manage technicians
- manage services
- configure service durations
- configure technician working hours
- activate/deactivate services
- view all appointments
- view operational dashboard
- manage business settings where required
- access system-wide operational information

Admin has the highest permission level.

---

# 5. PERMISSION MODEL

Implement role-based authorization.

Use this general model:

```text
CUSTOMER
    ↓
Own account / own devices / own appointments

RECEPTIONIST
    ↓
Customer + appointment operations

TECHNICIAN
    ↓
Assigned work + own schedule

ADMIN
    ↓
System configuration + all operations
```

Do not rely only on frontend hiding buttons.

Backend authorization must enforce permissions.

---

# 6. APPOINTMENT WORKFLOW

The core appointment lifecycle is:

```text
BOOKED
   ↓
CONFIRMED
   ↓
ARRIVED
   ↓
IN_SERVICE
   ↓
COMPLETED
```

Alternative valid endings:

```text
BOOKED → CANCELLED
CONFIRMED → CANCELLED
CONFIRMED → NO_SHOW
```

A completed appointment must not be moved back into an active state casually.

Invalid status transitions must be rejected by the backend.

Do not allow arbitrary status manipulation simply because the frontend sends a different status value.

---

# 7. SERVICE MODEL

Each service should have:

- name
- description
- category
- duration in minutes
- active/inactive status
- optional base price/estimate display if needed

Important:

Pricing/payment processing is NOT a core feature.

Do not build invoices or payment workflows because PayTrack handles financial logic separately.

ServiceSlot is about **scheduling and operational workflow**, not billing.

---

# 8. DEVICE MODEL

Because this is a repair center, a customer should be able to register a device.

A device should include information such as:

- customer
- device type
- brand
- model
- serial number if provided
- device description
- optional notes

Examples:

```text
Laptop
Dell
Inspiron 15
Serial: ABC123
```

or:

```text
Laptop
HP
ProBook 450
```

The device belongs to the customer.

A customer can own multiple devices.

---

# 9. APPOINTMENT MODEL

An appointment should conceptually contain:

- customer
- device
- service
- technician
- date
- start time
- end time
- status
- source
- notes
- createdBy
- createdAt
- updatedAt

Source may be:

```text
ONLINE
RECEPTION
WALK_IN
```

The system must distinguish scheduled appointments from walk-in queue entries.

---

# 10. TECHNICIAN SCHEDULE

Each technician needs working availability.

For the MVP, use weekly recurring working hours.

Example:

```text
Monday
09:00 - 17:00

Tuesday
09:00 - 17:00

Wednesday
OFF

Thursday
10:00 - 18:00

Friday
09:00 - 17:00
```

Do not build complex leave-management software.

An admin should be able to configure a technician's working schedule.

---

# 11. APPOINTMENT AVAILABILITY

Availability must be determined from:

1. technician working hours
2. service duration
3. existing appointments
4. current date/time restrictions
5. appointment status

A slot is NOT available when it overlaps with an existing active appointment assigned to that technician.

Canceled appointments should release their time slot.

Completed appointments should continue to exist as historical records but should not block future availability.

---

# 12. SLOT DURATION

To keep the scheduling engine manageable and reliable, service durations should be multiples of **30 minutes**.

Examples:

```text
30 minutes
60 minutes
90 minutes
120 minutes
```

The application should validate that service duration is a supported interval.

This makes availability generation predictable while still demonstrating real scheduling logic.

---

# 13. BOOKING CONFLICT RULE

This is one of the most important parts of the project.

The backend must NOT merely trust the frontend's statement:

> "This slot looks available."

The backend must independently verify availability before creating the appointment.

The system must prevent:

```text
Technician A
14:00 - 15:00
```

from being booked again for an overlapping appointment.

Examples:

```text
Existing:
14:00 → 15:00

Reject:
14:30 → 15:00

Reject:
13:30 → 14:30

Reject:
14:15 → 15:30

Allow:
15:00 → 16:00
```

The exact conflict logic must use proper start/end overlap rules.

---

# 14. BOOKING CONSISTENCY

The frontend's availability calculation is for user convenience.

The backend is the final authority.

When a booking request is submitted:

1. validate input
2. verify customer/device/service
3. verify technician
4. verify technician works during the requested period
5. verify appointment duration
6. verify no conflicting appointment exists
7. persist the booking safely
8. return the created appointment

If the requested time became unavailable between viewing the calendar and submitting the booking, the API must reject the request gracefully rather than creating a conflicting appointment.

The response should clearly state that the slot is no longer available.

---

# 15. DATABASE CONSISTENCY

Use MongoDB/Mongoose.

Where multiple writes must remain consistent, use transactions appropriately.

Do not add transactions everywhere merely to appear advanced.

For appointment creation or slot reservation, choose a design that actually prevents conflicting bookings under concurrent requests.

The implementation may use a dedicated slot/reservation representation if needed, but do NOT create unnecessary architectural complexity.

The final implementation must be explainable by a junior developer in an interview.

---

# 16. QUEUE MANAGEMENT

The queue is one of the project's major differentiators.

Customers who arrive for service should receive a queue position.

Example:

```text
Now Serving: Q-004

Waiting:
Q-005
Q-006
Q-007
Q-008
```

Receptionist actions:

- Check In
- Call Next
- Start Service
- Complete
- Skip
- Recall

The queue should support both:

- scheduled appointments that have arrived
- walk-in customers

The exact queue ordering rules must be deterministic.

For example:

1. customers checked in earlier generally come first
2. scheduled appointments should not be silently ignored because walk-ins exist
3. receptionist/admin should be able to see the queue clearly

Do NOT implement complicated hospital-grade triage.

---

# 17. WALK-IN WORKFLOW

A walk-in customer may arrive without an appointment.

Receptionist can:

1. find/create customer
2. select/register device
3. select service
4. create walk-in service request
5. assign an available technician if possible
6. place customer into the queue

Walk-ins should not automatically bypass scheduled customers without a clear rule.

Use a simple, predictable queue policy.

---

# 18. CUSTOMER CHECK-IN

For scheduled appointments:

```text
BOOKED
 ↓
CONFIRMED
 ↓
ARRIVED
```

Only after arrival should the appointment become eligible for active queue processing.

A customer cannot enter the queue simply by creating an appointment days in advance.

---

# 19. QUEUE STATUS

The queue should make these states visible:

```text
WAITING
CALLED
IN_SERVICE
COMPLETED
SKIPPED
```

Do not confuse queue state with appointment state.

Appointment lifecycle and queue lifecycle are related but should not be treated as identical concepts.

---

# 20. DASHBOARD

The staff dashboard should be operational, not decorative.

It should show meaningful information such as:

```text
Today's Appointments
Waiting in Queue
Currently In Service
Available Technicians
No Shows
Completed Today
```

Also show:

- today's appointment timeline
- current queue
- technician workload
- upcoming appointments
- urgent operational warnings if justified

Do NOT show fake business metrics.

Do NOT create meaningless charts simply to make the dashboard look impressive.

---

# 21. CUSTOMER FRONTEND

Customers should have a clean flow:

```text
Dashboard
   ↓
Services
   ↓
Select Service
   ↓
Select Device
   ↓
Choose Date
   ↓
View Available Technicians/Slots
   ↓
Confirm Appointment
```

After booking:

```text
Appointment Details
Service
Device
Technician
Date
Time
Status
```

The customer should also be able to see appointment history.

---

# 22. RECEPTION FRONTEND

Receptionist UI should behave like an operations console.

Important screens:

### Dashboard

Overview of the day.

### Appointments

Table/calendar style view with:

- date
- customer
- device
- service
- technician
- time
- status

Filters:

- date
- status
- technician
- service

### Queue

A large, highly readable queue interface.

### Customers

Searchable customer directory.

### Customer Detail

Shows:

- contact information
- devices
- appointment history
- service history

### Appointment Detail

Shows:

- customer
- device
- service
- technician
- appointment time
- status
- notes
- activity/history where justified

---

# 23. TECHNICIAN FRONTEND

Technician interface should be much simpler than the admin/receptionist interface.

Main screen:

```text
My Schedule
```

Show:

- today's appointments
- current appointment
- upcoming work
- customer/device details
- service description
- notes

Actions:

```text
Start Service
Complete Service
Add Notes
```

Do not expose administrative controls.

---

# 24. ADMIN FRONTEND

Admin pages should include:

- dashboard
- technicians
- services
- schedules
- appointments
- users where necessary

Admin should be able to manage configuration without accessing raw database details.

---

# 25. UI/UX DIRECTION

The application must look like a **real service-center operations product**, not a student CRUD project.

The visual style should be:

- professional
- clean
- restrained
- modern
- operational
- highly readable
- responsive

Avoid:

- excessive gradients
- glassmorphism
- giant rounded cards
- floating pill-style everything
- excessive shadows
- decorative animations
- fake marketing sections
- oversized hero sections
- generic AI-generated SaaS aesthetics

This is an internal business application.

The UI should prioritize:

- information hierarchy
- speed of operation
- clarity
- table readability
- obvious actions
- status visibility
- good form UX

---

# 26. COLOR SYSTEM

Use a restrained professional palette.

Use:

- neutral backgrounds
- white/light surfaces
- dark readable text
- one primary accent
- semantic status colors

Status colors may include:

```text
Success → green
Warning → amber
Error → red
Info → blue
Neutral → gray
```

Do not use a rainbow palette.

Do not use gradients as primary UI elements.

Do not use pure black or pure white as the dominant interface surfaces if a softer neutral works better.

---

# 27. TYPOGRAPHY

Use a clean modern sans-serif.

Readable typography is more important than visual novelty.

Numeric information, dates, times, queue numbers and tabular data should be easy to scan.

Use consistent typography hierarchy.

---

# 28. COMPONENT DESIGN

Build reusable React components.

Examples may include:

```text
Button
Input
Select
Modal
Drawer
Badge
Table
Pagination
EmptyState
LoadingSkeleton
ErrorState
FormField
StatusBadge
DatePicker
TimeSlotGrid
AppointmentCard
QueueItem
```

Do not create unnecessary abstractions.

A component should become reusable when multiple parts of the application genuinely need the same behavior or presentation.

---

# 29. FRONTEND STATE

Use appropriate state management.

Do NOT add Redux merely because it exists.

Use:

- local component state for local UI
- React context only when appropriate
- URL query parameters for shareable/filter state where useful
- a consistent API/data-fetching approach

Avoid scattering API calls throughout random components.

Keep API communication organized.

---

# 30. CUSTOM HOOKS

Where repeated behavior exists, use custom hooks.

Potential examples:

```text
useAuth
useAppointments
useAvailability
useQueue
useDebouncedSearch
usePagination
```

Do not create hooks simply to rename ordinary state.

Each hook should encapsulate genuinely reusable behavior.

---

# 31. LOADING / ERROR / EMPTY STATES

Every major data-driven screen must handle:

### Loading

Use a proper loading/skeleton state.

### Error

Give the user a clear recovery path.

### Empty

Explain why there is no data.

Examples:

```text
No appointments scheduled for today.
```

```text
No technicians available for the selected time.
```

```text
No customers match your search.
```

Do not leave blank screens.

Do not use fake placeholder data to disguise missing backend data.

---

# 32. FORM UX

Forms should:

- validate fields
- show clear field-level errors
- prevent duplicate submissions
- indicate submission state
- preserve user input when appropriate
- provide useful success/error feedback

Appointment booking must clearly show:

```text
Selected Service
Selected Device
Selected Technician
Selected Date
Selected Time
Duration
```

before final confirmation.

---

# 33. AVAILABILITY UI

The availability interface is a major frontend feature.

A customer should be able to:

1. select service
2. select device
3. select date
4. see available technicians/slots
5. select a slot
6. confirm appointment

Unavailable slots must be visually distinct.

Do not allow the UI to make unavailable slots look selectable.

If a slot becomes unavailable immediately before confirmation, show:

> “That slot was just booked. Please select another available time.”

Then refresh availability.

---

# 34. CALENDAR / TIME UI

Use a practical schedule representation.

Do not attempt to recreate Google Calendar.

A clean day schedule/time-slot interface is sufficient.

Example:

```text
09:00  Available
09:30  Booked — Ahmed
10:00  Available
10:30  Available
11:00  Booked — Sara
```

For staff:

```text
09:00 ─ Ahmed ─ Screen Replacement
10:00 ─ Ahmed ─ Diagnostics
11:00 ─ Available
```

The interface must clearly communicate technician occupancy.

---

# 35. RESPONSIVE DESIGN

The application must work on:

- desktop
- laptop
- tablet
- mobile

However, do not force a desktop enterprise table onto a tiny mobile screen.

On mobile:

- tables may become cards
- sidebar may become a drawer
- queue items may stack
- appointment details may become cards
- filters may collapse into a modal/drawer

Responsive design must be intentional rather than simply shrinking desktop UI.

---

# 36. ACCESSIBILITY

Implement reasonable accessibility practices:

- semantic HTML
- visible focus states
- labels for form inputs
- keyboard-accessible controls
- buttons that are actually buttons
- meaningful headings
- sufficient contrast
- accessible modal behavior

Do not claim WCAG certification.

The goal is competent frontend engineering.

---

# 37. AUTHENTICATION

Implement:

- registration
- login
- logout
- authenticated session handling
- protected routes

Passwords must be hashed.

Do not store plain-text passwords.

Do not expose sensitive user data through APIs.

---

# 38. AUTHORIZATION

Backend must enforce permissions.

Examples:

Customer cannot:

```text
GET all customers
GET another user's appointments
modify technician schedules
create services
```

Technician cannot:

```text
manage users
manage services
modify system settings
```

Receptionist cannot perform admin-only configuration.

Do not rely solely on frontend route protection.

---

# 39. API STRUCTURE

Use REST APIs.

Maintain clear boundaries such as:

```text
/api/auth
/api/users
/api/customers
/api/devices
/api/services
/api/technicians
/api/schedules
/api/appointments
/api/availability
/api/queue
```

The exact route naming should remain consistent across backend and frontend.

Do not create redundant endpoints when an existing endpoint can serve the need cleanly.

---

# 40. BACKEND ORGANIZATION

Use a sensible Express structure.

A suitable structure is:

```text
serviceslot/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── utils/
│   │   ├── seed/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── .env
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── README.md
└── .gitignore
```

Do not blindly create meaningless placeholder files.

Only create files that have a real responsibility.

---

# 41. DATABASE MODELS

The core models should include:

## User

```text
name
email
passwordHash
role
createdAt
updatedAt
```

Roles:

```text
customer
receptionist
technician
admin
```

---

## Customer Profile

Depending on architecture, customer information may be represented through User or a separate customer profile.

Do not duplicate the same personal data unnecessarily.

---

## Device

```text
customer
type
brand
model
serialNumber
notes
createdAt
updatedAt
```

---

## Service

```text
name
description
category
durationMinutes
isActive
createdAt
updatedAt
```

---

## Technician

Use a technician representation consistent with the User model.

Do not create duplicate authentication credentials.

A technician should map to a User with:

```text
role = technician
```

Additional technician information may include:

```text
specialization
active
```

---

## Technician Schedule

Represent recurring weekly working hours without building a complex enterprise scheduling system.

Example concept:

```text
technician
dayOfWeek
startTime
endTime
isWorking
```

---

## Appointment

```text
customer
device
service
technician
startAt
endAt
status
source
notes
createdBy
createdAt
updatedAt
```

Status:

```text
booked
confirmed
arrived
in_service
completed
cancelled
no_show
```

---

## Queue Entry

Queue state must be represented separately from appointment lifecycle where necessary.

Potential fields:

```text
appointment
queueNumber
status
checkedInAt
calledAt
startedAt
completedAt
createdAt
```

Walk-ins may reference an appointment/service-request structure appropriate to the final architecture.

---

# 42. DATABASE INDEXING

Add indexes only when justified.

Likely important query patterns include:

- user email uniqueness
- appointments by technician/date
- appointments by customer
- appointments by date/status
- queue entries for current day
- device by customer
- service active status

Do not add indexes randomly.

For each meaningful index, ensure there is a real query pattern that benefits from it.

---

# 43. VALIDATION

Validate input on the backend.

Validate:

- email
- required fields
- service duration
- appointment time
- technician
- customer
- device ownership
- allowed status transitions
- schedule constraints

A customer must not be allowed to book another customer's device.

A technician must not be assignable to an appointment outside their working schedule.

An inactive service should not be bookable.

A cancelled appointment should not become active through an invalid transition.

---

# 44. ERROR HANDLING

Implement predictable API errors.

At minimum handle:

```text
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Validation Error
500 Internal Server Error
```

Use `409 Conflict` where appropriate for booking conflicts.

Do not expose stack traces to normal users in production responses.

Log useful server-side information for debugging.

---

# 45. SECURITY BASICS

Implement reasonable portfolio-level security:

- hashed passwords
- authentication middleware
- authorization middleware
- request validation
- CORS configuration
- environment variables for secrets
- rate limiting for authentication endpoints if appropriate
- no secrets committed to Git
- safe error responses

Do not claim the application is enterprise-grade secure.

---

# 46. TECHNOLOGY STACK

Use:

## Frontend

- React
- Vite
- JavaScript
- React Router
- Axios
- Tailwind CSS
- Lucide React
- date-fns where useful
- React Hook Form
- Zod / compatible form validation

## Backend

- Node.js LTS
- Express
- MongoDB
- Mongoose
- dotenv
- cors
- bcrypt
- jsonwebtoken
- validation library
- morgan or equivalent development request logger

Do not install unnecessary packages.

Do not add Redux unless actual shared state complexity proves it is justified.

---

# 47. TAILWIND

Use the current Tailwind/Vite integration appropriate to the installed stable version.

Do not use obsolete Tailwind initialization commands merely because they appear in old tutorials.

Keep styling maintainable.

---

# 48. API CLIENT

Keep API communication centralized.

Do not scatter raw Axios calls throughout every component.

Use a consistent API layer.

Authentication handling should be centralized.

Error responses should be handled predictably.

---

# 49. SEED DATA

Create a development seed mechanism.

Seed realistic demo data:

- several customers
- several technicians
- several services
- multiple appointments
- different appointment statuses
- queue entries
- technician schedules
- several devices

Do not use random nonsense values.

Use believable example data suitable for a repair center.

Clearly document test credentials.

Never put real credentials or sensitive data into the repository.

---

# 50. DEMO ACCOUNTS

Provide development/demo accounts for at least:

```text
Admin
Receptionist
Technician
Customer
```

The README should explain how to log in during local development.

Passwords must be clearly marked as demo-only.

---

# 51. TESTING

Test the backend and critical workflows before considering the project complete.

At minimum manually verify:

### Authentication

- registration
- login
- logout
- invalid credentials
- protected endpoints

### Authorization

- customer restrictions
- technician restrictions
- receptionist permissions
- admin permissions

### Appointment

- successful booking
- unavailable technician
- outside working hours
- inactive service
- invalid device ownership
- cancellation
- rescheduling

### Booking conflict

Verify:

```text
Existing appointment:
14:00 → 15:00

Attempt:
14:30 → 15:00

Result:
409 Conflict
```

Also test:

```text
13:00 → 14:00
```

and:

```text
15:00 → 16:00
```

to verify boundary behavior.

### Queue

- check-in
- queue placement
- call next
- skip
- start service
- complete service

---

# 52. FRONTEND TESTING

At minimum, test important UI behavior such as:

- booking form validation
- unavailable slot handling
- appointment status rendering
- queue state rendering
- role-based navigation
- loading/error/empty states

Use an appropriate React testing approach where practical.

Do not create tests purely for volume.

---

# 53. GIT

Use Git.

Create meaningful commits.

Examples:

```text
feat: initialize serviceslot application
feat: add authentication
feat: add service management
feat: add technician schedules
feat: implement availability calculation
feat: implement appointment booking
feat: prevent appointment conflicts
feat: add queue management
feat: build receptionist dashboard
feat: add customer booking flow
fix: prevent overlapping technician appointments
test: add booking conflict tests
```

Do not commit the entire application as one giant commit.

---

# 54. BUILD ORDER

Implement in this order:

## Phase 1

Project initialization and architecture.

## Phase 2

Backend configuration and MongoDB connection.

## Phase 3

Authentication and role system.

## Phase 4

User/customer/device models.

## Phase 5

Services.

## Phase 6

Technician profiles and working schedules.

## Phase 7

Availability engine.

## Phase 8

Appointment creation/cancellation/rescheduling.

## Phase 9

Conflict prevention and consistency handling.

## Phase 10

Queue management.

## Phase 11

Customer frontend.

## Phase 12

Receptionist frontend.

## Phase 13

Technician frontend.

## Phase 14

Admin configuration screens.

## Phase 15

Dashboard/polish/error states/accessibility.

## Phase 16

Testing and bug fixing.

## Phase 17

Seed data and demo accounts.

## Phase 18

Production configuration and deployment preparation.

## Phase 19

README/documentation.

---

# 55. IMPORTANT CURSOR EXECUTION RULE

You are authorized to create the complete application in the project directory.

However:

**Do not create random features.**

**Do not change the product concept.**

**Do not replace MongoDB with PostgreSQL/Supabase.**

**Do not replace Express with another backend framework.**

**Do not replace React/Vite with Next.js.**

**Do not add an entirely different architecture.**

**Do not turn this into a generic booking SaaS.**

**Do not add payments, invoicing, accounting, inventory, AI, chat, or social features.**

**Do not create fake dashboards with fabricated metrics.**

Implement what is specified.

---

# 56. MISSING-DETAIL POLICY

If a small implementation detail is not explicitly specified:

1. Do not invent a new feature.
2. Choose the simplest implementation consistent with the specification.
3. Keep the decision local and reversible.
4. Document the decision briefly in code/comments or an implementation notes section if necessary.
5. Do not stop the entire build to ask a question unless the ambiguity would materially change the product or architecture.

Do not use an ambiguity as an excuse to expand the scope.

---

# 57. NO PLACEHOLDER IMPLEMENTATIONS

Do not leave:

```text
TODO
Coming soon
Fake API
Mock-only dashboard
Hardcoded booking results
Hardcoded queue state
Fake availability
```

in the final application.

The important workflows must actually function end-to-end.

Temporary development mocks are acceptable only while the real implementation is being built and must be removed from the final working flow.

---

# 58. UI QUALITY STANDARD

The finished application should look like something a small repair business could realistically use.

It must NOT look like:

- a university assignment
- a tutorial clone
- a bare CRUD application
- an AI-generated generic dashboard
- a template with random cards

The user should immediately understand:

```text
What is happening today?
What appointments are coming?
Who is waiting?
Which technician is working?
What actions can I take?
```

The receptionist dashboard should optimize for operational speed.

The technician dashboard should optimize for clarity.

The customer interface should optimize for easy booking.

The admin interface should optimize for configuration and oversight.

---

# 59. BUSINESS LOGIC PRIORITIES

The most important business rules in the project are:

### Rule 1

Customers can only manage their own devices.

### Rule 2

A service must be active to be booked.

### Rule 3

A technician must be active and appropriately configured.

### Rule 4

Appointments must fit inside technician working hours.

### Rule 5

Appointment duration comes from the selected service.

### Rule 6

Conflicting technician appointments must be rejected.

### Rule 7

Cancelled appointments no longer occupy future availability.

### Rule 8

Completed historical appointments remain visible in history.

### Rule 9

Invalid appointment status transitions must be rejected.

### Rule 10

Only authorized staff can manage the operational queue.

### Rule 11

Queue state and appointment state are related but not identical.

### Rule 12

Backend validation is authoritative even when the frontend already validates the same data.

---

# 60. PERFORMANCE

Do not prematurely optimize.

However:

- avoid unnecessary API requests
- debounce search where appropriate
- paginate large tables
- avoid obvious repeated renders
- avoid fetching large datasets when small subsets are needed
- keep components reasonably focused

Performance optimization should be practical, not theoretical.

---

# 61. DOCUMENTATION

Create a professional README containing:

## Overview

What ServiceSlot is.

## Problem

What business problem it solves.

## Features

Core features only.

## Tech Stack

Frontend/backend/database.

## Architecture

High-level explanation.

## Setup

Exact local setup commands.

## Environment Variables

Document required variables without exposing secrets.

## Demo Accounts

Development credentials.

## API

Important endpoint groups.

## Business Rules

Especially:

- availability
- conflict prevention
- appointment lifecycle
- queue workflow

## Screenshots

Document where screenshots should be added.

## Deployment

Explain the deployment architecture once deployed.

## Future Improvements

Only realistic future ideas.

Do not claim unfinished features as implemented.

---

# 62. DEPLOYMENT TARGET

The application should be deployment-ready.

A reasonable architecture is:

```text
React/Vite frontend
        ↓
Express API
        ↓
MongoDB Atlas
```

Use practical hosting platforms.

Do not introduce unnecessary cloud infrastructure.

Ensure:

- production environment variables
- frontend API URL
- backend CORS
- MongoDB connection
- authentication
- production build

all work correctly.

---

# 63. FINAL DEFINITION OF DONE

ServiceSlot is complete only when:

### Backend

- authentication works
- roles work
- services work
- customers work
- devices work
- technician schedules work
- availability works
- appointment booking works
- conflicts are prevented
- cancellation works
- rescheduling works
- queue works
- technician workflow works
- validation works
- error handling works

### Frontend

- customer booking flow works
- staff dashboard works
- technician dashboard works
- admin configuration works
- responsive behavior works
- forms work
- filters work
- important loading states exist
- important empty states exist
- errors are handled
- navigation is coherent
- UI is visually polished

### Quality

- no major TODO functionality remains
- no fake data in production flows
- no obvious console errors
- no broken routes
- no uncontrolled duplicate API requests
- no exposed secrets
- no unnecessary dependencies
- project structure is understandable

### Portfolio

- deployed demo exists
- GitHub repository is clean
- README is complete
- demo credentials are available
- screenshots are available
- major business decisions are understood
- major technical decisions are explainable in an interview

---

# 64. INTERVIEW PREPARATION

The implementation should make it possible for me to answer questions such as:

### Frontend

- How is the booking interface structured?
- How did you manage appointment state?
- How did you avoid duplicating API logic?
- How did you handle loading and error states?
- How does the slot picker determine availability?
- How did you make the application responsive?

### Backend

- How does appointment booking work?
- How do you prevent overlapping appointments?
- Why is the backend the final authority for availability?
- How are roles enforced?
- Why are queue and appointment state separate?
- How do you handle cancellation?
- How do you validate appointment transitions?
- What happens when two users try to book the same time?

### Database

- Why these MongoDB models?
- Which fields are indexed?
- Why?
- How are customers related to devices?
- How are technicians related to users?
- How is appointment history preserved?

### Architecture

- Why React + Express + MongoDB?
- Why this folder structure?
- Why separate controllers and services?
- Where is the business logic located?
- How would you scale this system later?

Do not create artificial complexity merely to generate interview questions.

---

# 65. ABSOLUTE SCOPE BOUNDARY

Do NOT add the following unless I explicitly request a later enhancement:

- payments
- invoices
- accounting
- inventory
- SMS integration
- WhatsApp integration
- email automation
- AI assistant
- chat
- customer reviews
- loyalty program
- marketplace
- multi-branch enterprise support
- subscription system
- advanced analytics
- microservices
- event streaming
- Redis
- Kafka
- GraphQL
- Kubernetes

This project is complete without those features.

---

# 66. FINAL PRODUCT TEST

Before declaring completion, simulate three real scenarios.

## Scenario A — Customer booking

```text
Customer logs in
→ selects device
→ selects screen replacement
→ selects date
→ sees available slots
→ selects technician/time
→ confirms
→ appointment appears
```

## Scenario B — Receptionist

```text
Receptionist logs in
→ sees today's appointments
→ customer arrives
→ checks customer in
→ customer enters queue
→ receptionist calls next
→ technician receives job
```

## Scenario C — Conflict

```text
Technician already booked 14:00–15:00
→ customer attempts overlapping booking
→ frontend shows unavailable information where possible
→ backend independently validates
→ booking is rejected
→ frontend shows understandable conflict message
```

All three scenarios must work end-to-end.

---

# 67. IMPLEMENTATION PHILOSOPHY

Build this as a real product, not as a tutorial.

Prefer:

> simple + correct + understandable

over:

> complicated + impressive-looking + fragile.

When choosing between two valid approaches, prefer the one that:

1. solves the actual problem
2. is easier to understand
3. is easier to test
4. is easier to explain in an interview
5. doesn't introduce unnecessary dependencies

The goal is not to create the most sophisticated appointment system on the internet.

The goal is to create a **credible, polished, technically defensible junior full-stack project**.

---

# 68. START INSTRUCTION

After receiving this specification:

1. Inspect the current project directory.
2. Confirm the root structure.
3. Create the complete application structure.
4. Initialize frontend and backend.
5. Install only required dependencies.
6. Create environment templates.
7. Implement the backend and frontend according to the specification.
8. Keep the implementation consistent with the defined scope.
9. Test the application continuously while building.
10. Fix implementation errors rather than leaving broken placeholders.
11. Seed realistic demo data.
12. Verify the three final scenarios.
13. Prepare the README.
14. Make the application ready for local use and deployment.

Do not ask me to re-explain requirements already present in this specification.

Do not replace or reinterpret the project.

Do not add unrelated features.

Do not stop after scaffolding.

The objective is a **complete, functioning ServiceSlot application**, not a partially generated starter project.