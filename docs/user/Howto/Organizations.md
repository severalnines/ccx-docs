# Organizations
*Introduced in v.1.59*

An organization groups the people who work on the same datastores. Datastores, VPCs and parameter groups belong to an organization, not to the user who created them. Every member of an organization sees its resources, and their role decides what they can change.

:::note
Your CCX provider decides whether organizations are shown in the UI. If you log in through your provider's portal, the portal may manage your organizations for you; in that case, ask your provider to change your membership or role.
:::

## Your personal organization

Every user who signs up gets a personal organization. Resources you create belong to it unless you choose another organization. Nobody else can be invited to it, and it can't be deleted.

## Roles

Each member has one role per organization. A role includes everything the roles below it can do.

| Role | Can do |
| --- | --- |
| `admin` | Everything `dba` can do, and manage the organization: rename or delete it, invite members, change their roles and remove them. |
| `dba` | Everything `developer` can do, and create, change and delete datastores, VPCs and parameter groups. |
| `developer` | Everything `read` can do, and manage databases and database users in existing datastores, and see their connection credentials. |
| `read` | View the organization's datastores, VPCs and parameter groups. |

## Choosing an organization

If you belong to more than one organization, choose one in the organization selector at the top of the page. The UI shows the resources of the selected organization, and new resources are created in it.

## Creating and managing an organization

Open **Organizations** from the user menu. There you can:

- **Create** an organization. You become its owner and an `admin`. Depending on your provider, creating an organization may require an active subscription.
- **Rename** or **delete** an organization (`admin`). Delete its datastores, VPCs and parameter groups first.
- **Leave** an organization. The owner and the only `admin` of an organization can't leave it.

## Members and invitations

An `admin` invites a member by email address and chooses their role. The person must already have a CCX account with that email address. The invitation appears for them in CCX, where they can accept or decline it. An invitation expires after 24 hours.

An `admin` can also change a member's role or remove a member. The organization's owner can't be removed, and the last `admin` can't be removed or given a lower role.

## Using the API

API requests act on one organization at a time. Choose it with the `CCX-Owner` header, or the `owner` query parameter, set to `org:<organization ID>`:

```bash
curl -H "CCX-Owner: org:<organization ID>" https://ccx.example.com/api/...
```

To find the IDs of your organizations, and your role in each, call `GET /api/v2/auth/scopes`. A request without `CCX-Owner` or `owner` uses your personal organization. If you have no personal organization and belong to several organizations, the request fails with `400 Bad Request`; name the organization explicitly.
