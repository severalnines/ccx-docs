# Manage database users

On the **Users** tab of a datastore, you create admin users, delete users and generate connection strings. Every datastore has the default admin user `ccxadmin`. Use admin users to create other users with fewer privileges, with SQL or the database's own tools.

The privileges of an admin user depend on the database. For database-specific details, see:

- [MySQL user management](../Reference/Products/MySQL/User-Management.md)
- [Valkey user management](../Reference/Products/Valkey/User-Management.md)
- [SQL Server user management](../Reference/Products/MSSQLServer/User-Management.md)

## Prerequisites

- A datastore in the **Available** state.
- To connect with a user, the IP address of your client added as a trusted source. Accounts can connect only from trusted sources. See [Firewall](Firewall.md).

## List database users

1. Open the datastore and go to the **Users** tab.
2. Look at the table. It shows the **Account**, its **Privileges** and the **Actions**. On MySQL, it also shows the **Authentication Plugin**.

![Users tab with the ccxadmin user and one admin user](../images/listusers2.png)

## Create an admin user

1. Go to the **Users** tab.
2. Click **Create Admin user**.
3. Enter the **Username** and the **Password**.
4. Fill in the fields for your database:
    - **PostgreSQL**:
        - **Grant host-level control (PostgreSQL SUPERUSER)**: gives the user the PostgreSQL `SUPERUSER` attribute.
        - **Create own database**: creates a database for the user.
    - **MySQL** and **MariaDB**:
        - **Database name**: the database the user gets privileges on.
        - On MySQL only: **Authentication plugin** (default `caching_sha2_password`, or `mysql_native_password`).
5. Click **Create**.

![Create Admin user dialog for MySQL](../images/createusermysql.png)

The new user appears in the table on the **Users** tab.

## Delete a database user

1. Go to the **Users** tab.
2. In the row of the user, click the delete icon in the **Actions** column.
3. Confirm the deletion.

![Delete user confirmation](../images/dropuser.png)

You cannot delete `ccxadmin`.

## Generate a connection string

The **Connection assistant** generates connection strings for common drivers and languages, such as JDBC.

1. Go to the **Users** tab.
2. Click **Connection assistant**.
3. Select the **Database user**, the **Database name** and the **Endpoint** (primary or replica).
4. Under **Connection string examples**, select the **Technology**.
5. Copy the connection string and replace the password placeholder with the password of the user.

The generated strings do not verify the server certificate. To verify it, change the URL as follows. This example is a JDBC connection string for PostgreSQL:

```java
String url = "jdbc:postgresql://<HOST>:<PORT>/<DATABASE>?sslmode=verify-full&sslrootcert=<PATH_TO_CA_CERTIFICATE>";
Connection conn = DriverManager.getConnection(url, "<USERNAME>", "<PASSWORD>");
```

`<PATH_TO_CA_CERTIFICATE>` is the CA certificate you download from the **Settings** tab. See [Download the CA certificate](Datastore-settings.md#download-the-ca-certificate).

## Related

- [Manage databases](Database-Db-management.md)
- [Firewall](Firewall.md)
