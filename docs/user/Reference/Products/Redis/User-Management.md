# User management

:::note

CCX no longer offers Redis for new datastores. This page is for existing Redis datastores. For new datastores, use Valkey. See [Valkey user management](../Valkey/User-Management.md).

:::

You manage Redis users on the **Users** tab of the datastore.

## View existing users

To view existing Redis users:

1. Open the datastore and go to the **Users** tab.
2. The list shows the user accounts and their privileges.

![Users tab with the list of users](../../../images/list_redis_valkey_users.png)

### User information displayed

- **Account:** Username of the Redis user.
- **Privileges:** Specific privileges granted or filtered out.
- **Actions:** Options to manage (modify/delete) the user.

:::note

CCX always adds `-@admin` to the privileges of a user, for security reasons.

:::

## Create a Redis admin user

![Create Admin user dialog](../../../images/create_admin_user_redis_valkey.png)

To create a new Redis admin user:

1. Click **Create Admin user**.
2. Fill in the required fields:

   - **Username:** Enter the desired username.
   - **Password:** Enter a secure password for the user.
   - **Categories:** Enter the privilege categories. The default, `+@all`, grants all categories except the ones CCX filters out, such as `@admin`.

3. Optionally, restrict the user further:

   - **Commands:** Enter commands to explicitly allow (`+`) or disallow (`-`). For example:

     - Allow command: `+get`
     - Disallow command: `-get`

   - **Channels:** Redis Pub/Sub channel patterns the user can access, starting with `&`, for example `&channel` or `&*`.

   - **Keys:** Key patterns the user can access, starting with `~`, for example `~key` or `~*`.

4. Click **Create**.

## Default privilege filtering

CCX ensures the security of your Redis instance by automatically filtering potentially harmful privileges:

- **`-@admin`:** Restricts administrative commands.

You cannot grant these privileges through the CCX UI.

## Firewall and access control

Users can connect only from trusted sources. See [Firewall](../../../Howto/Firewall.md).
