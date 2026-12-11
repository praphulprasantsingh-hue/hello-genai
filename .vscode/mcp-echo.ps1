$ErrorActionPreference = "Stop"

function Send-JsonRpc {
    param(
        [Parameter(Mandatory = $true)]
        [object]$Payload
    )

    [Console]::Out.WriteLine(($Payload | ConvertTo-Json -Compress -Depth 10))
}

function New-ErrorResponse {
    param(
        [object]$Id,
        [int]$Code,
        [string]$Message
    )

    return @{
        jsonrpc = "2.0"
        id = $Id
        error = @{
            code = $Code
            message = $Message
        }
    }
}

while ($null -ne ($line = [Console]::In.ReadLine())) {
    if ([string]::IsNullOrWhiteSpace($line)) {
        continue
    }

    try {
        $request = $line | ConvertFrom-Json
    } catch {
        Send-JsonRpc (New-ErrorResponse $null -32600 "Invalid Request")
        continue
    }

    if ($null -eq $request.id) {
        continue
    }

    switch ($request.method) {
        "initialize" {
            $protocolVersion = $request.params.protocolVersion
            if ([string]::IsNullOrWhiteSpace($protocolVersion)) {
                $protocolVersion = "2024-11-05"
            }

            Send-JsonRpc @{
                jsonrpc = "2.0"
                id = $request.id
                result = @{
                    protocolVersion = $protocolVersion
                    capabilities = @{
                        tools = @{}
                    }
                    serverInfo = @{
                        name = "echo-windows"
                        version = "1.0.0"
                    }
                }
            }
        }
        "ping" {
            Send-JsonRpc @{
                jsonrpc = "2.0"
                id = $request.id
                result = @{}
            }
        }
        "tools/list" {
            Send-JsonRpc @{
                jsonrpc = "2.0"
                id = $request.id
                result = @{
                    tools = @(
                        @{
                            name = "echo"
                            description = "Echoes the supplied message."
                            inputSchema = @{
                                type = "object"
                                properties = @{
                                    message = @{
                                        type = "string"
                                        description = "Message to echo."
                                    }
                                }
                                required = @("message")
                            }
                        }
                    )
                }
            }
        }
        "tools/call" {
            $toolName = $request.params.name
            $message = $request.params.arguments.message

            if ($toolName -ne "echo" -or $null -eq $message) {
                Send-JsonRpc (New-ErrorResponse $request.id -32602 "Invalid tool call")
                continue
            }

            Send-JsonRpc @{
                jsonrpc = "2.0"
                id = $request.id
                result = @{
                    content = @(
                        @{
                            type = "text"
                            text = [string]$message
                        }
                    )
                    isError = $false
                }
            }
        }
        default {
            Send-JsonRpc (New-ErrorResponse $request.id -32601 "Method not found")
        }
    }
}
