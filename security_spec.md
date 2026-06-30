# Security Specification for Momentum AI

## 1. Data Invariants
- A User profile can only be created or read by the authenticated user matching the document ID.
- A Mission document belongs strictly to its creator (`userId == request.auth.uid`). No other user can read, create, or update it.
- A Task document belongs strictly to its creator (`userId == request.auth.uid`). Subtasks must be linked to a mission owned by the same user.
- Chat history, Learning analytics, and Daily briefs belong exclusively to the authenticated user.
- All timestamp fields (`createdAt`, `updatedAt`) must align with the server timestamp (`request.time`).

## 2. The "Dirty Dozen" Rogue Payloads (Must be Denied)

1. **Identity Spoofing in Mission Create**:
   User A attempts to create a mission where `userId` is set to User B's UID.
2. **Privilege Escalation on User Profile**:
   User tries to set an unrequested field `role: "admin"` or `isAdmin: true` on their user document.
3. **Ghost Fields on Mission Update**:
   User attempts to update a mission with an unauthorized field `systemModelScore: 99`.
4. **ID Poisoning Attack**:
   An attacker attempts to create a mission with a 500-character corrupted ID (`id: "abc###!!!..."`).
5. **PII Leakage in User Listing**:
   A random signed-in user tries to list all user documents to harvest email addresses.
6. **Immutable Field Manipulation**:
   A user tries to modify the `createdAt` or `userId` of an existing mission.
7. **Client Timestamp Forgery**:
   A user tries to submit a forged historical `createdAt` date instead of `request.time`.
8. **Resource Exhaustion (Denial of Wallet)**:
   A user attempts to write a list containing 10,000 subtask tags in a single document write.
9. **Orphaned Task Creation**:
   User tries to create a subtask with a non-matching user ID or without a valid mission link.
10. **State Shortcutting**:
    A user tries to bypass the execution lifecycle and set a mission directly to `completed` without registering correct milestones or timestamps.
11. **Cross-Tenant Analytics Alteration**:
    User A attempts to read or write the `learning_analytics` of User B.
12. **Chat Log Hijacking**:
    User A attempts to insert messages into the `chat_history` document of User B.

---

# Firestore Rules

The `firestore.rules` file has been designed to prevent these 12 attacks mathematically.
Let's write the complete rules file now.
