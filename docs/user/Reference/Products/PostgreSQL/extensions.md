# Extensions

CCX supports a set of PostgreSQL extensions. You create an extension in each database where you need it.

## Supported extensions

| Extension | Name in `CREATE EXTENSION` | PostgreSQL version |
|---|---|---|
| pgvector | `vector` | 15 and later |
| PostGIS | `postgis` | 15 and later |
| pgAudit | `pgaudit` | 15 and later |

Trusted extensions that ship with PostgreSQL, such as `pgcrypto`, can also be created by `ccxadmin`. Extensions that require a superuser cannot.

## Create an extension

### Prerequisites

- A PostgreSQL datastore in the **Available** state, with a version that supports the extension.
- Your IP address added as a trusted source. See [Firewall](../../../Howto/Firewall.md).
- The `ccxadmin` password, or another admin user. You find the connection details on the **Nodes** tab, under **Connection information**.

### Steps

1. Connect to the primary, to the database where you need the extension:

   ```bash
   psql "host=<PRIMARY_HOST> user=ccxadmin dbname=<DATABASE> sslmode=require"
   ```

2. Create the extension:

   ```sql
   CREATE EXTENSION vector;
   ```

   PostgreSQL returns:

   ```text
   CREATE EXTENSION
   ```

3. Check that the extension exists:

   ```sql
   SELECT extname, extversion FROM pg_extension;
   ```

The extension is replicated to the replicas.

## Related

- [pgvector](https://github.com/pgvector/pgvector)
- [PostGIS documentation](https://postgis.net/documentation/)
- [CREATE EXTENSION](https://www.postgresql.org/docs/current/sql-createextension.html) in the PostgreSQL documentation
