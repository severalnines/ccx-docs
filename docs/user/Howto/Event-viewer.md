# View events and the audit log

The **Events & Logs** tab of a datastore has three sections:

- **Events**: the jobs that ran on the datastore, such as deployment, scaling, promotion, backups and configuration changes.
- **Logs**: the log files of the database. See [View database logs](Logs-Viewer.md).
- **Audit Log**: the actions that users performed on the datastore.

This page covers **Events** and **Audit Log**.

## Prerequisites

- A datastore.

## View events

1. Open the datastore and go to the **Events & Logs** tab.
2. Look at the **Events** section. Each row is one job:
    - **When**: the time the job ran.
    - **Status**: the state of the job, for example **Finished**.
    - **Initiated by**: whether a user or CCX started the job.
    - **Description**: what the job did, for example "Added 2 new nodes successfully".

![Events table with finished scaling and promotion jobs](../images/eventviewer.png)

Use **Events** to follow a job you started, such as [scaling](Scale-a-Datastore.md) or a [restore](Restore-backup.md). When the job completes, its status changes to **Finished**.

## View the audit log

1. Go to the **Events & Logs** tab.
2. In the **Audit Log** section, select a date range.
3. Look at the entries. Each one shows **When**, **User**, **Type** and **Description**.
4. Expand an entry to see its details.

## Related

- [View database logs](Logs-Viewer.md)
- [Datastore statuses](../Reference/Datastore-Statuses.md)
