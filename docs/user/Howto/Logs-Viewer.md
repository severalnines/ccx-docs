# View database logs

The **Logs** section of the **Events & Logs** tab lists the log files of the database, such as the error log. You can read a log file in the CCX UI or download it, for example to troubleshoot a failed query or a node that does not start.

For the jobs that ran on the datastore and for the audit log, see [View events and the audit log](Event-viewer.md).

## Prerequisites

- A datastore in the **Available** state.

## View or download a log file

1. Open the datastore and go to the **Events & Logs** tab.
2. Find the file in the **Logs** section. The table shows:
    - **Name**: the path of the log file on the node, for example `/var/log/mysql/error.log`.
    - **When**: the time of the last change to the file.
3. In the row of the file, click **⋯**.
4. Click **View Log** to read the file in the CCX UI, or **Download** to save it.

![Logs section with two MySQL log files](../images/logs.png)

The files depend on the database. For example, PostgreSQL writes one file per day, named `postgresql-<DATE>.log`.

## Related

- [View events and the audit log](Event-viewer.md)
- [Change database parameters](Datastore-settings.md#change-database-parameters)
