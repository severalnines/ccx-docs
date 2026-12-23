# Manage datastores with Terraform

The CCX Terraform provider manages datastores, parameter groups and VPCs as code. With it, you can deploy datastores, scale them and change their firewall rules from Terraform configuration files, the same way you manage your other infrastructure.

The provider is published in the [Terraform Registry](https://registry.terraform.io/providers/severalnines/ccx/latest). Its source code and more examples are on [GitHub](https://github.com/severalnines/terraform-provider-ccx).

## Prerequisites

- A current Terraform release.
- A CCX account.
- The URL of your CCX installation, for example `https://ccx.example.com`.
- The codes of the cloud provider, region, instance size and volume type that your CCX offers, for example `aws`, `eu-north-1` and `m5.large`. The **Create datastore** wizard shows display names, not these codes. Ask your CCX provider for the codes, or read them from the [CCX API](../Technical/API.md).

## Create OAuth2 credentials

The provider authenticates to CCX with OAuth2 client credentials.

1. Open the user menu and click **Account**.
2. Go to the **Security** tab.
3. Under **OAuth2 credentials**, click **Create credentials**.
4. Enter a **Description**, for example `Terraform provider`.
5. Optional: set the **Expiration time**. Leave it empty for credentials that do not expire.
6. Click **Create**.

    ![Create credentials dialog with Description and Expiration time](../images/createcreds.png)

7. Copy the **Client ID** and the **Client secret**, then click **Close**.

:::warning

CCX shows the client secret only once. Store it in a safe place before you close the dialog.

:::

The new credentials appear in the **OAuth2 credentials** table, with their status, expiry and last use. From the **Actions** column you can disable, revoke or remove them.

## Configure the provider

1. Create a file named `terraform.tf` with this content:

    ```hcl
    terraform {
      required_providers {
        ccx = {
          source  = "severalnines/ccx"
          version = "~> <PROVIDER_VERSION>"
        }
      }
    }

    variable "ccx_client_id" {
      type = string
    }

    variable "ccx_client_secret" {
      type      = string
      sensitive = true
    }

    provider "ccx" {
      base_url      = "<CCX_URL>"
      client_id     = var.ccx_client_id
      client_secret = var.ccx_client_secret
    }
    ```

    Replace `<PROVIDER_VERSION>` with the latest version from the [Terraform Registry](https://registry.terraform.io/providers/severalnines/ccx/latest). Replace `<CCX_URL>` with the URL of your CCX installation, for example `https://ccx.example.com`.

    :::warning

    Always set `base_url`, or the `CCX_BASE_URL` environment variable. Without it, the provider connects to `https://app.mydbservice.net`, and authentication against your own CCX installation fails.

    :::

2. Pass the credentials as environment variables, so that they are not stored in the file:

    ```bash
    export TF_VAR_ccx_client_id='<CLIENT_ID>'
    export TF_VAR_ccx_client_secret='<CLIENT_SECRET>'
    ```

3. Download the provider:

    ```bash
    terraform init
    ```

## Create a datastore with a parameter group

This example creates a parameter group for MySQL 8.4 with the Primary / Replicas configuration (shown as **Master / Replicas** in the console), and a MySQL datastore with three nodes that uses it.

1. Add the resources to `terraform.tf`:

    ```hcl
    resource "ccx_parameter_group" "asteroid" {
      name             = "asteroid"
      database_vendor  = "mysql"
      database_version = "8.4"
      database_type    = "replication"

      parameters = {
        table_open_cache = 8000
        sql_mode         = "STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION"
      }
    }

    resource "ccx_datastore" "luna_mysql" {
      name            = "luna_mysql"
      size            = 3
      type            = "replication"
      db_vendor       = "mysql"
      db_version      = "8.4"
      tags            = ["new", "test"]
      cloud_provider  = "<CLOUD_PROVIDER>"
      cloud_region    = "<CLOUD_REGION>"
      instance_size   = "<INSTANCE_SIZE>"
      volume_size     = 80
      volume_type     = "<VOLUME_TYPE>"
      parameter_group = ccx_parameter_group.asteroid.id
    }
    ```

    Replace `<CLOUD_PROVIDER>`, `<CLOUD_REGION>`, `<INSTANCE_SIZE>` and `<VOLUME_TYPE>` with values that your CCX offers. The `db_vendor`, `db_version` and `type` of the datastore must match the `database_vendor`, `database_version` and `database_type` of the parameter group. Otherwise `terraform apply` fails. See [Parameter groups](Parameter-group.md).

2. Review the plan:

    ```bash
    terraform plan
    ```

3. Apply it:

    ```bash
    terraform apply
    ```

The datastore appears in the CCX UI. When the deployment is complete, its status is **Available**.

## Change a datastore

You can change these settings of an existing datastore in Terraform:

- The name and the tags
- The number of nodes (add and remove nodes)
- The instance size
- The volume type and the volume size
- The notification recipients
- The maintenance window
- The firewall rules (trusted sources)

Change the value in the resource, then run `terraform plan` and `terraform apply`.

## Change the parameters of a datastore

To change a parameter, change its value in `parameters` of the `ccx_parameter_group` resource, then run `terraform plan` and `terraform apply`. The provider updates the group in place, and CCX applies the new values to every datastore that uses the group.

You cannot change `database_vendor`, `database_version` or `database_type` of an existing group. To change only one datastore, or to move a datastore to a group for another version, create a new parameter group and point the datastore to it:

1. Add a new parameter group with the new values:

    ```hcl
    resource "ccx_parameter_group" "asteroid2" {
      name             = "asteroid2"
      database_vendor  = "mysql"
      database_version = "8.4"
      database_type    = "replication"

      parameters = {
        table_open_cache = 7000
        sql_mode         = "NO_ENGINE_SUBSTITUTION"
      }
    }
    ```

2. In the `ccx_datastore` resource, change `parameter_group` to the new group:

    ```hcl
    parameter_group = ccx_parameter_group.asteroid2.id
    ```

3. Run `terraform plan` and `terraform apply`.

A datastore uses only one parameter group at a time. Test parameter changes on a test datastore before you apply them to production.

## Manage VPCs

The provider also has a `ccx_vpc` resource, which creates a VPC for datastores with the **Private** network type. Pass its `id` to `network_vpc_uuid` of a `ccx_datastore`. See the provider documentation in the [Terraform Registry](https://registry.terraform.io/providers/severalnines/ccx/latest/docs/resources/vpc).

## Limitations

- You cannot change `database_vendor`, `database_version` or `database_type` of a parameter group. Create a new group and reference it instead.
- You cannot change the availability zone of a datastore.

## Related

- [Parameter groups](Parameter-group.md)
- [MCP server for AI assistants](../Technical/MCP.md)
- [API](../Technical/API.md)
