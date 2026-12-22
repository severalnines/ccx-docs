# User management

You manage Valkey users on the **Users** tab of the datastore. CCX creates each user as a Valkey ACL user, with the privileges you enter.

## View users

Open the datastore and go to the **Users** tab. The list shows each user with these columns:

- **Account**: the username.
- **Privileges**: the ACL rules of the user.
- **Actions**: options to manage or delete the user.

![Users tab of a Valkey datastore with the list of users](../../../images/list_redis_valkey_users.png)

## Create an admin user

### Prerequisites

- A Valkey datastore in the **Available** state.

### Steps

1. Open the datastore and go to the **Users** tab.
2. Click **Create Admin user**.
3. Enter the **Username** and the **Password**.
4. In **Categories**, enter the command categories the user can run. Start each category with `+@` to allow it or `-@` to deny it. The default is `+@all`.
5. Optionally, restrict the user further:

   - **Commands**: commands to allow or deny. Start each command with `+` or `-`, for example `+get -set`.
   - **Keys**: key patterns the user can access. Start each pattern with `~`, for example `~app:*`. `~*` gives access to all keys.
   - **Channels**: Pub/Sub channel patterns the user can access. Start each pattern with `&`, for example `&news.*`. `&*` gives access to all channels.
6. Click **Create**.

![Create Admin user dialog with the Categories, Commands, Keys and Channels fields](../../../images/create_admin_user_redis_valkey.png)

Separate several entries in a field with spaces. Key and channel patterns only grant access: Valkey ACLs have no rule that denies access to a single key or channel. To limit a user to some keys, enter only the patterns for those keys.

For the full ACL syntax, see [ACL](https://valkey.io/topics/acl/) in the Valkey documentation.

## Default privilege filtering

CCX always adds `-@admin` to the categories of a user. Users created in CCX cannot run administrative commands, such as `CONFIG SET`, `SHUTDOWN` or `REPLICAOF`. You cannot grant the `@admin` category through the CCX UI.

## Firewall and access control

Users can connect only from trusted sources. See [Firewall](../../../Howto/Firewall.md).

## Related

- [Database user management](../../../Howto/Database-User-management.md)
