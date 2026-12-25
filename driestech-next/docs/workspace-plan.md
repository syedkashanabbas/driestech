# DriesTech workspace: the plan

One private app for the whole company, at `/dashboard`. It works for 1 or 2 people today and for about 50 people with managers later, without rebuilding it. Everyone is remote, so anything a person would ask across a desk must be visible here.

## Pages

The layout follows the modern issue-tracker pattern: a thin rail for the areas, a side menu, one panel, and a side window to open a work item without leaving the list.

| Area | Page | What it is for |
|---|---|---|
| Work | **Home** | My work for the week, stand-up, projects, company news, who is off |
| Work | **Your work** | Assigned, created and watched items, with a summary |
| Work | **Inbox** | Notifications: all, unread, mentions, archive |
| Work | **Drafts**, **Stickies** | Unfinished items (kept in this browser) and private notes |
| Work | **All work items**, **Analytics** | Across every project the person can see |
| Project | **Overview**, **Work items** | Progress; list, board, calendar, table and timeline with filters, grouping and bulk changes |
| Project | **Cycles**, **Modules**, **Views** | Time boxes with a points chart, parts of the product, saved filters |
| Project | **Pages**, **Intake**, **Settings** | Notes with sub-pages, requests to accept or decline, custom states and limits |
| Team | **Stand-ups**, **Time**, **Time off**, **People** | As before |
| Website | **Overview**, **Leads**, **Meetings**, **Chats** | What the public website brings in |
| Settings | **Profile**, **Roles**, **Activity** | Own account, permissions, history |

Not built yet: AI writing help, live editing by two people at once, customers and releases, initiatives across projects, GitHub and Slack links, import from other tools, email digests, automations, custom fields.

## Roles

Roles are only named sets of permissions, so they can be changed in the app without code.

| Permission | Admin | Manager | Team lead | Member | Sales | Viewer |
|---|---|---|---|---|---|---|
| See all projects | yes | yes | | | | |
| Create and edit projects | yes | yes | | | | |
| Plan sprints | yes | yes | yes | | | |
| Add tasks | yes | yes | yes | yes | yes | |
| Assign tasks to others | yes | yes | yes | yes | | |
| Edit any task in their projects | yes | yes | yes | | | |
| Delete tasks | yes | yes | yes | | | |
| See everyone's stand-ups, time and reports | yes | yes | | | | |
| Approve time off | yes | yes | | | | |
| Post company news | yes | yes | | | | |
| Write docs | yes | yes | yes | yes | yes | |
| See leads, meetings and chats | yes | yes | | | yes | |
| Change leads and meetings | yes | yes | | | yes | |
| Invite and manage people | yes | | | | | |
| Manage roles | yes | | | | | |
| See the activity log | yes | | | | | |
| Change company settings | yes | | | | | |

The **Owner** role can do everything and cannot be edited or deleted.

Rules the database enforces, whatever the screen shows:

1. Nobody can give a role that can do more than they can, or edit a person or role above their own.
2. Nobody can change their own role or switch themselves off, so there is always an owner.
3. People only receive data for projects they are in, unless they may see all projects.
4. A manager can always see the stand-ups and hours of the people who report to them, and answer their time-off requests.
5. A person who leaves is switched off, not deleted: they are logged out at once, their open tasks become unassigned, and their history stays.

## Joining

An admin adds a name, username and role and gets a private link, valid for 7 days and usable once. The person opens it and chooses their own password. Nobody ever sends a password in a chat. The same link type resets a forgotten password.

## Growing from 2 to 50

| Size | What changes |
|---|---|
| 1 to 5 | Owner and Members. One team. One sprint per project, one or two weeks. |
| 6 to 15 | Add a Team lead per project and a Sales role. Stand-ups replace most calls. |
| 16 to 50 | Add Managers. Set "reports to" for everyone, one team per 4 to 8 people. Time-off and hours go to the manager. |

## Parts

1. **Now:** everything in the page list above.
2. **Later, when needed:** email or WhatsApp notices to staff (needs a mail service), client logins with their own project view, invoices, GitHub links on tasks, two-step login.

Two-step login should come before the team passes about 10 people.
