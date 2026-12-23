# MySQL and MariaDB metrics

These charts are on the **Monitoring** tab when **Chart set** is **Database nodes**. **Summary** shows **Queries**, **Temporary tables**, **Sorting**, **Database connections**, **Aborted connections** and **Aborted clients** for all nodes. Select a node under **Node** to see all the charts below.

The values come from the server status variables. The [MySQL server status variables](https://dev.mysql.com/doc/refman/8.4/en/server-status-variables.html) and [MariaDB server status variables](https://mariadb.com/kb/en/server-status-variables/) references describe each one.

| Chart | What it shows |
| --- | --- |
| Handler stats | Row-level read and write requests from the SQL layer to the storage engine (`Handler_*` variables). See [Handler stats](#handler-stats). |
| Handler transaction stats | Transaction requests to the storage engine, such as commits and rollbacks. |
| Database connections | Connected clients (`Threads_connected`), the connection limit (`max_connections`), the highest number of connections used at the same time (`Max_used_connections`), and connection attempts (`Connections`). |
| Queries | Statements run by the server per second. |
| Scan operations | Full table scans by `SELECT`, `UPDATE` and `DELETE` statements (series `select_scan`, `update_scan` and `delete_scan`). Many full scans can mean that an index is missing. |
| Table locking | Table locks granted at once (`Table_locks_immediate`) and table locks that had to wait (`Table_locks_waited`). |
| Temporary tables | Internal temporary tables created, in memory and on disk. Many tables on disk can slow queries down. |
| Sorting | Sort operations (`Sort_*` variables), including merge passes that need extra disk work. |
| Aborted connections | Connections closed because the client did not close them properly (`Aborted_clients`), failed connection attempts (`Aborted_connects`) and failed logins (`Access_denied_errors`). |
| Memory utilization | The configured sizes of the main memory buffers: the InnoDB buffer pool, the InnoDB log buffer, the InnoDB adaptive hash index, the key buffer and the query cache. It does not show the memory the server actually uses. |

## Handler stats

| Series | Counts requests to |
| --- | --- |
| Read first | Read the first entry in an index. Frequent full index scans make this grow. |
| Read key | Read a row based on a key. A high value means that queries use indexes. |
| Read last | Read the last key in an index. |
| Read next | Read the next row in key order, as in a range scan. |
| Read rnd | Read a row based on a fixed position, often after a sort. |
| Read rnd next | Read the next row in the data file. A high value means many full table scans. |
| Delete | Delete a row. |
| Update | Update a row. |
| Write | Insert a row into a table. |
