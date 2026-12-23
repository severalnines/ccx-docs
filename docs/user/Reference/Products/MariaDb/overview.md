# Overview

CCX offers MariaDB in two configurations:

- **Primary / Replicas** (shown as **Master / Replicas** in the console): MariaDB replication with one primary and read-only replicas.
- **Multi-Primary** (shown as **Multi-Master** in the console): MariaDB Cluster (Galera), where every node accepts writes.

Use Primary / Replicas for general-purpose applications. Use Multi-Primary only if you migrate an application that already runs on MariaDB Cluster.

If you are new to MariaDB Cluster, read the [MariaDB Galera Cluster known limitations](https://mariadb.com/docs/galera-cluster/reference/mariadb-galera-cluster-known-limitations) and the [MariaDB Galera Cluster documentation](https://mariadb.com/docs/galera-cluster) first. They help you decide if your application can benefit from it. Every table in a Multi-Primary datastore must have a primary key.

Primary / Replicas uses MariaDB replication based on GTIDs. Replication is semi-synchronous: the primary waits for a replica to acknowledge each transaction, and falls back to asynchronous replication if no replica answers within 10 seconds.

For the MariaDB versions that CCX offers, see [Supported databases](../../Supported-Databases.md).

## Scaling

You can scale storage and nodes while the datastore is online. See [Scale a datastore](../../../Howto/Scale-a-Datastore.md).

### Nodes (horizontal)

- The node counts you can choose depend on your CCX installation. By default, a datastore has 1, 2 or 3 nodes.
- A Multi-Primary datastore must have an odd number of nodes. By default, 1 or 3.

### Nodes (vertical)

You cannot change the instance type of an existing node. To move to a larger instance type, add nodes with the larger instance type, then remove the smaller nodes.

### Storage

- The maximum storage size depends on the cloud provider and the instance size.
- You can increase the storage size. You cannot decrease it.

## Further reading

- [Backup](Backup.md)
- [Restore](restore.md)
- [Configuration](configuration.md)
- [Importing data](Importing-Data.md)
- [TLS connections](TLS-Connection.md)
- [Limitations](limitations.md)
