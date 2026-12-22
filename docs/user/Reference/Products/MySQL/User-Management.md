# User management

Every MySQL datastore has a default admin user, `ccxadmin`. You can create more admin users on the **Users** tab of the datastore. See [Database user management](../../../Howto/Database-User-management.md) for the steps in the CCX UI.

When you create an admin user, you choose the authentication plugin. The default is `caching_sha2_password`. The **Users** tab shows the authentication plugin of each user in the **Authentication Plugin** column.

Users can connect only from the trusted sources in the datastore firewall. See [Firewall](../../../Howto/Firewall.md).

## Admin user privileges

`ccxadmin` and the admin users you create in the CCX UI have these privileges on all databases (`*.*`):

- SELECT, INSERT, UPDATE, DELETE, CREATE, DROP, RELOAD, PROCESS, REFERENCES, INDEX, ALTER, SHOW DATABASES, CREATE TEMPORARY TABLES, LOCK TABLES, EXECUTE, REPLICATION SLAVE, REPLICATION CLIENT, CREATE VIEW, REPLICATION_SLAVE_ADMIN, SHOW VIEW, CREATE ROUTINE, ALTER ROUTINE, CREATE USER, EVENT, TRIGGER, GRANT

An admin user can create users and grant them privileges on all databases.

### System databases

Admin users cannot change the `mysql` and `sys` databases. On these databases, CCX revokes these privileges from admin users:

- INSERT, UPDATE, DELETE, CREATE, DROP, REFERENCES, INDEX, ALTER, CREATE TEMPORARY TABLES, LOCK TABLES, EXECUTE, CREATE VIEW, SHOW VIEW, CREATE ROUTINE, ALTER ROUTINE, EVENT, TRIGGER

## Create a user with fewer privileges

Use an admin user to create application users that have only the privileges they need.

### Prerequisites

- The host or address of your client is a trusted source in the datastore firewall.
- The password of `ccxadmin` or of another admin user.

### Steps

1. Connect to the primary as an admin user:

    ```bash
    mysql -u ccxadmin -p -h <PRIMARY_HOST>
    ```

2. Create the user:

    ```sql
    CREATE USER '<USERNAME>'@'%' IDENTIFIED BY '<PASSWORD>';
    ```

3. Grant the user the privileges it needs on one database:

    ```sql
    GRANT SELECT, INSERT, UPDATE, DELETE ON <DATABASE>.* TO '<USERNAME>'@'%';
    ```

4. Check the grants:

    ```sql
    SHOW GRANTS FOR '<USERNAME>'@'%';
    ```

`<PRIMARY_HOST>` is the primary host from the **Nodes** tab.

## Related

- [Limitations](limitations.md)
- [TLS connections](TLS-Connection.md)
