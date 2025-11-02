# JoinGroup Component Implementation Plan

## Overview

This plan outlines the implementation of a JoinGroup component that will be integrated into the GroupViewer.svelte component. The component will allow users to join an existing group by providing their first name, last name, and username.

## Component Architecture

```mermaid
graph TD
    A[GroupViewer.svelte] --> B[JoinGroup.svelte]
    B --> C[NameFields.svelte]
    B --> D[UsernameField.svelte]
    B --> E[API: /api/join-group]
    E --> F[Database: user table]
    E --> G[Database: group table]

    H[GroupCreator.svelte] --> C
    H --> D
```

## Implementation Steps

### 1. Create JoinGroup API Endpoint (Priority 1)

#### /api/join-group (POST)

- Accepts: firstName, lastName, username, shortcode
- Validates:
  - All fields are provided
  - Username is unique
  - User is not already a member of the group
  - Group exists
- Creates new user with groupId set to the group
- Updates group's participant count
- Returns: success status and user data

### 2. Create Reusable Components (Priority 2)

#### NameFields.svelte

- Extract the first name and last name input fields from GroupCreator.svelte
- Make it reusable with props for:
  - `firstName` (bindable)
  - `lastName` (bindable)
  - `showValidation` (boolean)
  - `errors` (object with firstName/lastName errors)

#### UsernameField.svelte

- Extract the username input field with validation from GroupCreator.svelte
- Include real-time username availability checking
- Props:
  - `username` (bindable)
  - `showValidation` (boolean)
  - `errors` (object with username errors)

### 3. Create JoinGroup Component (Priority 3)

#### JoinGroup.svelte

- Initially shows "Join this group" button
- On click, reveals form with NameFields and UsernameField components
- Includes submit button
- Handles form submission with validation
- Updates UI without page refresh on success
- Shows appropriate error messages

### 4. Integration with GroupViewer (Priority 4)

#### GroupViewer.svelte modifications

- Import and use JoinGroup component
- Only show when user is not already a member
- Pass group shortcode to JoinGroup
- Handle successful join by updating the users list

### 5. State Management (Priority 5)

#### After successful join

- Add new user to the local users array
- Update isCurrentUserMember state
- Store username in localStorage
- Store shortcode in localStorage
- Show success message

## Technical Considerations

### Form Validation

- Client-side validation for required fields
- Real-time username availability checking
- Server-side validation for security

### Error Handling

- Display validation errors inline
- Show network errors gracefully
- Handle edge cases (group not found, etc.)

### User Experience

- Loading states during API calls
- Clear success/error feedback
- Smooth transitions when showing/hiding form

### Security

- Server-side validation of all inputs
- Prevent duplicate usernames
- Prevent joining if already a member
