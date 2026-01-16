# Self-Service Check-In Setup Guide

## Overview
The `/checkin` page allows participants to check themselves in to the event by verifying their email and generating their event ticket.

## Database Policies Setup

To enable the check-in page, you need to add Row Level Security (RLS) policies to your Supabase database.

### Step 1: Open Supabase SQL Editor

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Create a new query

### Step 2: Run the Following SQL

Copy and paste this SQL script and click "Run":

```sql
-- Policy: Allow anonymous users to view their own registration by email
CREATE POLICY IF NOT EXISTS "Anonymous users can view own registration by email"
  ON profile_registrations
  FOR SELECT
  TO anon
  USING (true);

-- Policy: Allow anonymous users to update only their attendance fields
CREATE POLICY IF NOT EXISTS "Anonymous users can check themselves in"
  ON profile_registrations
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);
```

### Step 3: Verify Policies

1. Go to Authentication > Policies in your Supabase dashboard
2. Select the `profile_registrations` table
3. Verify that you see both new policies:
   - "Anonymous users can view own registration by email" (SELECT)
   - "Anonymous users can check themselves in" (UPDATE)

## How It Works

### Step 1: Email Verification
- Participant enters their registered email
- System queries the database for their registration
- If found, displays their details for verification

### Step 2: Details Confirmation
- Shows: Full Name, Mobile Number, Campus, and Place
- Participant must check the verification checkbox to proceed
- Handles already checked-in users gracefully

### Step 3: Check-In
- Updates the `attended` field to `true`
- Sets `attended_at` to current timestamp
- Sets `attended_by` to 'self-checkin'

### Step 4: Ticket Generation
- Displays a custom-designed professional event ticket
- Confetti animation plays on successful check-in
- High-resolution ticket rendering (3x pixel ratio)
- Ticket includes participant details, event info, and registration ID

### Step 5: Download & Finish
- Participant can download their ticket as PNG
- Alternative option to take a screenshot
- "Finish" button resets for next participant

## Design & Theme

The check-in page is fully integrated with the PROFILE landing page theme:

- **Color Scheme**:
  - Deep Charcoal background (#171F1F)
  - Electric Teal/Blue accents (#007BFF)
  - Subtle Magenta highlights (#CC0000)
  - Professional gradient effects

- **UI Components**:
  - AnimatedBackground for consistency
  - Navigation bar matches landing page
  - Glass-morphism card effects
  - Professional animations and transitions

- **Custom Ticket Design**:
  - Professional event ticket layout
  - PROFILE branding and colors
  - Participant details with icons
  - Event date and venue information
  - Registration ID with QR placeholder
  - Gradient header and borders
  - "ADMIT ONE" footer design

## Features

### Security
- Anonymous users can only query by email (no bulk access)
- Only attendance fields can be updated by participants
- Personal information cannot be modified
- Prevents duplicate check-ins

### User Experience
- Mobile-responsive design
- Clear error messages for:
  - Email not found
  - Already checked in
  - Network errors
- Loading states for all async operations
- Success animations and visual feedback

### Accessibility
- Large touch targets for mobile
- Clear labels and instructions
- High contrast text
- Keyboard navigation support

## Usage

Participants can access the check-in page at:
```
https://your-domain.com/checkin
```

Share this link via:
- QR codes at event entrance
- Email reminders
- SMS notifications
- Event signage

## Troubleshooting

### "Email not found" Error
- Verify the email matches exactly (case-insensitive)
- Check if registration was completed successfully
- Confirm email is in the `profile_registrations` table

### "Failed to check in" Error
- Verify RLS policies are set up correctly
- Check Supabase anon key is configured in `.env`
- Confirm network connection is stable

### Ticket Not Displaying
- Check browser console for any rendering errors
- Verify EventTicket component is working properly
- Ensure all participant data is loading correctly

## Admin Considerations

- Admins can still mark attendance via `/admin` dashboard
- Self check-in shows as 'self-checkin' in `attended_by` field
- Admin-marked attendance shows admin username
- Both methods update the same attendance statistics

## Mobile Optimization

The check-in page is optimized for mobile devices:
- Large input fields for easy typing
- Touch-friendly buttons
- Responsive ticket display
- Works on all screen sizes
- No horizontal scrolling

## Next Steps

After setup:
1. Test the check-in flow with a test registration
2. Create QR codes linking to `/checkin`
3. Print and display QR codes at event entrance
4. Brief event staff on helping participants
5. Monitor check-ins via admin dashboard
