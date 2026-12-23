# Glossary

This page defines the terms used in the CCX User Guide and in the CCX UI.

| Term | Definition | Also called |
| --- | --- | --- |
| Always On | A Microsoft SQL Server configuration with a primary and a secondary in an availability group. CCX uses asynchronous commit mode. The console shows it as **Always On (async commit mode)**. | Always On availability group |
| Audit log | The list of every action taken on a datastore, by a user or by CCX, on the **Events & Logs** tab. See [View events and the audit log](../Howto/Event-viewer.md). | |
| Availability zone (AZ) | An isolated location inside a region. With **Multi AZ**, CCX places the nodes of a datastore in different zones, so the loss of one zone does not stop the whole datastore. | Zone |
| Backup | A copy of a datastore's data that CCX takes on a schedule. You can restore it into the same datastore or into a new one. See [Backup and restore](../Howto/Restore-backup.md). | |
| Cloud | The infrastructure provider that runs the nodes of a datastore. | Cloud service provider |
| Configuration | How the nodes of a datastore replicate data, for example Primary / Replicas or Multi-Primary (shown as **Master / Replicas** and **Multi-Master** in the console). See [Supported databases](Supported-Databases.md#configurations). | Topology |
| Connection string | The host, port, user and database to connect to, shown on the **Overview** and **Nodes** tabs. | DSN, endpoint |
| Database | The database engine that runs on a datastore, for example PostgreSQL. Also a database created inside a datastore. See [Supported databases](Supported-Databases.md). | Database engine, DBMS |
| Datastore | A database deployment in CCX: one or more nodes that run the same database. Every datastore has a unique ID. Include the ID when you contact support. | Service, cluster |
| Failover | When the primary fails and CCX promotes a replica to be the new primary. | |
| Firewall | The list of trusted sources allowed to connect to a datastore. See [Firewall](../Howto/Firewall.md). | |
| Galera | The synchronous replication technology behind the **Multi-Primary** configuration of MariaDB (MariaDB Cluster) and MySQL (Percona XtraDB Cluster). | |
| Instance size | The CPU and memory of a node, for example **Tiny** (2 CPU, 4 GB RAM). | Instance type |
| Maintenance window | The day of the week and start time (UTC) when CCX may apply updates to a datastore. Set it on the **Settings** tab. | |
| Monitoring | Charts of system and database metrics per node, on the **Monitoring** tab. See [Metrics](Observability/Metrics/Introduction.md). | |
| Multi-Primary | A configuration where every node accepts writes. Available for MariaDB and MySQL. The console shows it as **Multi-Master**. | Multi-master, clustered |
| Node | A virtual machine that runs the database. A node has an instance size and a storage volume. | Instance, server, VM |
| OAuth2 credentials | A client ID and secret that tools such as the Terraform provider and the MCP server use to call the CCX API. Create them under **Account**, on the **Security** tab. | API credentials |
| Parameter group | A named set of database parameter values that you can assign to one or more datastores. See [Parameter groups](../Howto/Parameter-group.md). | DB parameters |
| Point-in-time recovery (PITR) | Restoring a backup and then replaying the database's change log up to a chosen moment. | PITR |
| Primary | The node that accepts writes. | Master, writer |
| Primary / Replicas | A configuration with one primary and read-only replicas. Available for MariaDB and MySQL; PostgreSQL (Streaming Replication) and Valkey (Sentinel) work the same way. The console shows it as **Master / Replicas**. | Primary/replica, high availability |
| Region | A geographic area where a cloud has data centers. A datastore runs in one region. | |
| Replica | A read-only node that copies data from the primary and can take over if the primary fails. | Read replica, secondary, slave |
| Sentinel | The Valkey configuration. Valkey Sentinel monitors the primary and promotes a replica if the primary fails. | |
| Status | The last known state of a datastore. See [Datastore statuses](Datastore-Statuses.md). | State |
| Storage | The persistent disk of each node. You can increase it, but not reduce it. | Volume, disk |
| Trusted source | An IP address or CIDR range allowed to connect to a datastore. | Firewall rule |
| Virtual private cloud (VPC) | A private network in your cloud account. A datastore with the **Private** network type runs inside a VPC, so its traffic does not cross the public internet. | Private network |
| Volume type | The kind of storage a node uses, for example **GP2**. Volume types differ in performance (IOPS) and price. | Storage type |
