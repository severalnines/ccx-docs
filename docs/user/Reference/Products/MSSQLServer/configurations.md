# Configuration

This page describes important SQL Server configuration options on CCX datastores.

## User connections

SQL Server has no `max_connections` setting. The maximum number of simultaneous user connections is set by the `user connections` server configuration option:

- The default value is `0`. SQL Server then adjusts the number of user connections automatically, up to the maximum of 32,767.
- In practice, the number of connections is limited by your applications and by the memory of the instance. Each connection uses memory.
- In most cases, you do not have to change this option.

To see the current value, run:

```sql
SELECT name, value, value_in_use
FROM sys.configurations
WHERE name = 'user connections';
```

You can also run `EXEC sp_configure 'user connections';`. To see the number of connections that SQL Server allows, run `SELECT @@MAX_CONNECTIONS;`.

For more information, see [Configure the user connections server configuration option](https://learn.microsoft.com/en-us/sql/database-engine/configure-windows/configure-the-user-connections-server-configuration-option) in the Microsoft documentation.
