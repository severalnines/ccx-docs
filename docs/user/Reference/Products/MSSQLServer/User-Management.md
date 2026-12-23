# User management

You create Microsoft SQL Server admin users on the **Users** tab of the datastore. CCX creates the default admin user `ccxadmin` when it deploys the datastore.

## Prerequisites

- A SQL Server datastore in the **Available** state.

## Create an admin user

1. Open the datastore and go to the **Users** tab.
2. Click **Create Admin user**.
3. Enter the **Username** and the **Password**.
4. Click **Create**.

The new user appears in the list of users on the **Users** tab. The user can connect only from a trusted source. See [Firewall](../../../Howto/Firewall.md).

## How CCX creates the user

CCX creates a SQL Server login and adds it to the `sysadmin` server role:

```sql
CREATE LOGIN <USERNAME> WITH PASSWORD = '<PASSWORD>', DEFAULT_DATABASE = [master], CHECK_EXPIRATION = OFF, CHECK_POLICY = OFF;
ALTER SERVER ROLE [sysadmin] ADD MEMBER [<USERNAME>];
```

This means:

- The user is a member of `sysadmin`, so it has full control of the SQL Server instance. Use it to create users with fewer privileges for your applications, with `CREATE LOGIN` and `CREATE USER`.
- `CHECK_POLICY = OFF`: the Windows password policy is not applied to the password. Choose a strong password yourself.
- `CHECK_EXPIRATION = OFF`: the password does not expire.

:::warning

A `sysadmin` user can change or drop logins, databases and settings that CCX needs to manage the datastore, such as `ccxadmin`, the availability group and the monitoring login. Do not change these objects.

:::

## Related

- [Database user management](../../../Howto/Database-User-management.md)
- [Limitations](limitations.md)
