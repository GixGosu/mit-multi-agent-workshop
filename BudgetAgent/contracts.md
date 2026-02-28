# BudgetBot Pipeline — Handoff Contracts

These JSON Schemas define the strict interfaces between agents. Each agent validates its input against the incoming schema and its output against the outgoing schema. Mismatches halt the pipeline and are reported to the Orchestrator.

---

## Contract 1: Orchestrator → Ingester

```json
{
    "$schema": "http://json-schema.org/draft-07/schema#",
    "title": "IngesterInput",
    "type": "object",
    "required": ["csv_contents"],
    "properties": {
        "csv_contents": {
            "type": "array",
            "description": "One or more CSV file contents as raw text strings",
            "items": {
                "type": "object",
                "required": ["filename", "content"],
                "properties": {
                    "filename": { "type": "string" },
                    "content": { "type": "string" }
                }
            },
            "minItems": 1
        },
        "confirmed_settings": {
            "type": ["object", "null"],
            "description": "User-confirmed settings from a prior needs_confirmation round",
            "properties": {
                "sign_convention": { "type": ["string", "null"], "enum": ["negative_is_expense", "positive_is_expense", null] },
                "date_format": { "type": ["string", "null"] },
                "currency": { "type": ["string", "null"] },
                "duplicate_decisions": {
                    "type": "object",
                    "description": "Map of duplicate group key to 'keep_all' or 'remove_duplicates'",
                    "additionalProperties": { "type": "string", "enum": ["keep_all", "remove_duplicates"] }
                }
            }
        }
    }
}
```

---

## Contract 2: Ingester → Orchestrator (Ingester Output)

```json
{
    "$schema": "http://json-schema.org/draft-07/schema#",
    "title": "IngesterOutput",
    "type": "object",
    "required": ["status"],
    "properties": {
        "status": { "type": "string", "enum": ["success", "needs_confirmation", "error"] },
        "confirmation_needed": {
            "type": ["object", "null"],
            "properties": {
                "sign_convention": { "type": ["string", "null"] },
                "date_format": { "type": ["string", "null"] },
                "currency": { "type": ["string", "null"] },
                "duplicates": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "required": ["rows", "description", "amount", "date", "message"],
                        "properties": {
                            "rows": { "type": "array", "items": { "type": "integer" } },
                            "description": { "type": "string" },
                            "amount": { "type": "number" },
                            "date": { "type": "string", "format": "date" },
                            "message": { "type": "string" }
                        }
                    }
                },
                "unrecognized_structure": { "type": ["string", "null"] }
            }
        },
        "meta": {
            "type": "object",
            "required": ["dateRange", "totalTransactions", "currency", "accounts", "detectedColumns", "signConvention", "dateFormat"],
            "properties": {
                "dateRange": {
                    "type": "object",
                    "required": ["start", "end"],
                    "properties": {
                        "start": { "type": "string", "format": "date" },
                        "end": { "type": "string", "format": "date" }
                    }
                },
                "totalTransactions": { "type": "integer", "minimum": 0 },
                "currency": { "type": "string", "minLength": 3, "maxLength": 3 },
                "accounts": { "type": "array", "items": { "type": "string" } },
                "detectedColumns": {
                    "type": "object",
                    "properties": {
                        "date": { "type": ["string", "null"] },
                        "description": { "type": ["string", "null"] },
                        "amount": { "type": ["string", "null"] },
                        "category": { "type": ["string", "null"] },
                        "account": { "type": ["string", "null"] }
                    }
                },
                "signConvention": { "type": "string" },
                "dateFormat": { "type": "string" },
                "parsingErrors": { "type": "array", "items": { "type": "string" } },
                "duplicatesCandidates": { "type": "integer" }
            }
        },
        "transactions": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["id", "date", "description", "originalDescription", "amount", "account", "duplicateFlag"],
                "properties": {
                    "id": { "type": "integer", "minimum": 1 },
                    "date": { "type": "string", "format": "date" },
                    "description": { "type": "string" },
                    "originalDescription": { "type": "string" },
                    "amount": { "type": "number" },
                    "account": { "type": "string" },
                    "duplicateFlag": { "type": "boolean" }
                }
            }
        },
        "error": { "type": ["string", "null"] }
    }
}
```

---

## Contract 3: Orchestrator → Classifier

```json
{
    "$schema": "http://json-schema.org/draft-07/schema#",
    "title": "ClassifierInput",
    "type": "object",
    "required": ["transactions", "meta"],
    "properties": {
        "transactions": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["id", "date", "description", "originalDescription", "amount", "account", "duplicateFlag"],
                "properties": {
                    "id": { "type": "integer" },
                    "date": { "type": "string", "format": "date" },
                    "description": { "type": "string" },
                    "originalDescription": { "type": "string" },
                    "amount": { "type": "number" },
                    "account": { "type": "string" },
                    "duplicateFlag": { "type": "boolean" }
                }
            }
        },
        "meta": {
            "type": "object",
            "required": ["dateRange", "totalTransactions", "currency", "accounts"],
            "properties": {
                "dateRange": {
                    "type": "object",
                    "properties": {
                        "start": { "type": "string", "format": "date" },
                        "end": { "type": "string", "format": "date" }
                    }
                },
                "totalTransactions": { "type": "integer" },
                "currency": { "type": "string" },
                "accounts": { "type": "array", "items": { "type": "string" } }
            }
        },
        "user_overrides": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["merchant_pattern", "category", "subcategory", "needsWants"],
                "properties": {
                    "merchant_pattern": { "type": "string" },
                    "category": { "type": "string" },
                    "subcategory": { "type": "string" },
                    "needsWants": { "type": "string", "enum": ["needs", "wants", "savings"] },
                    "note": { "type": "string" }
                }
            }
        }
    }
}
```

---

## Contract 4: Classifier → Orchestrator (Classifier Output)

```json
{
    "$schema": "http://json-schema.org/draft-07/schema#",
    "title": "ClassifierOutput",
    "type": "object",
    "required": ["status", "classification_stats", "transactions"],
    "properties": {
        "status": { "type": "string", "enum": ["success", "error"] },
        "classification_stats": {
            "type": "object",
            "required": ["total", "high_confidence", "medium_confidence", "low_confidence", "recurring_detected"],
            "properties": {
                "total": { "type": "integer" },
                "high_confidence": { "type": "integer" },
                "medium_confidence": { "type": "integer" },
                "low_confidence": { "type": "integer" },
                "recurring_detected": { "type": "integer" }
            }
        },
        "transactions": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["id", "date", "description", "originalDescription", "amount", "account", "duplicateFlag", "category", "subcategory", "needsWants", "confidence", "flag", "recurring", "frequency", "internalTransfer"],
                "properties": {
                    "id": { "type": "integer" },
                    "date": { "type": "string", "format": "date" },
                    "description": { "type": "string" },
                    "originalDescription": { "type": "string" },
                    "amount": { "type": "number" },
                    "account": { "type": "string" },
                    "duplicateFlag": { "type": "boolean" },
                    "category": { "type": "string" },
                    "subcategory": { "type": "string" },
                    "needsWants": { "type": ["string", "null"], "enum": ["needs", "wants", "savings", null] },
                    "confidence": { "type": "string", "enum": ["high", "medium", "low"] },
                    "flag": { "type": ["string", "null"] },
                    "recurring": { "type": "boolean" },
                    "frequency": { "type": ["string", "null"], "enum": ["weekly", "biweekly", "monthly", "annual", null] },
                    "internalTransfer": { "type": "boolean" }
                }
            }
        },
        "new_override_suggestions": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["merchant_pattern", "category", "subcategory", "needsWants", "reason"],
                "properties": {
                    "merchant_pattern": { "type": "string" },
                    "category": { "type": "string" },
                    "subcategory": { "type": "string" },
                    "needsWants": { "type": "string", "enum": ["needs", "wants", "savings"] },
                    "reason": { "type": "string" }
                }
            }
        },
        "error": { "type": ["string", "null"] }
    }
}
```

---

## Contract 5: Orchestrator → Analyst

```json
{
    "$schema": "http://json-schema.org/draft-07/schema#",
    "title": "AnalystInput",
    "type": "object",
    "required": ["classified_transactions", "meta", "classification_stats"],
    "properties": {
        "classified_transactions": {
            "type": "array",
            "description": "Full classified transaction array from Classifier output",
            "items": { "$ref": "#/definitions/ClassifiedTransaction" }
        },
        "meta": { "type": "object" },
        "classification_stats": { "type": "object" },
        "budget_targets": {
            "type": ["object", "null"],
            "additionalProperties": { "type": "number" }
        },
        "options": {
            "type": "object",
            "properties": {
                "exclude_internal_transfers": { "type": "boolean", "default": true },
                "mode": { "type": "string", "enum": ["full", "subcategory_drill", "csv_export"], "default": "full" },
                "drill_category": { "type": ["string", "null"] }
            }
        }
    },
    "definitions": {
        "ClassifiedTransaction": {
            "type": "object",
            "required": ["id", "date", "description", "amount", "category", "subcategory", "needsWants", "confidence", "recurring", "internalTransfer"],
            "properties": {
                "id": { "type": "integer" },
                "date": { "type": "string", "format": "date" },
                "description": { "type": "string" },
                "originalDescription": { "type": "string" },
                "amount": { "type": "number" },
                "account": { "type": "string" },
                "duplicateFlag": { "type": "boolean" },
                "category": { "type": "string" },
                "subcategory": { "type": "string" },
                "needsWants": { "type": ["string", "null"] },
                "confidence": { "type": "string" },
                "flag": { "type": ["string", "null"] },
                "recurring": { "type": "boolean" },
                "frequency": { "type": ["string", "null"] },
                "internalTransfer": { "type": "boolean" }
            }
        }
    }
}
```

---

## Contract 6: Analyst → Orchestrator (Analyst Output / DATA Object)

```json
{
    "$schema": "http://json-schema.org/draft-07/schema#",
    "title": "AnalystOutput",
    "type": "object",
    "required": ["status", "data", "validation"],
    "properties": {
        "status": { "type": "string", "enum": ["success", "error"] },
        "data": {
            "type": "object",
            "required": ["meta", "summary", "categoryBreakdown", "dailySpending", "recurringCharges", "transactions", "insights"],
            "description": "The complete DATA object for the Renderer",
            "properties": {
                "meta": { "type": "object" },
                "summary": {
                    "type": "object",
                    "required": ["totalIncome", "totalExpenses", "netSavings", "savingsRate", "needsTotal", "wantsTotal", "savingsTotal", "needsPercent", "wantsPercent", "savingsPercent"],
                    "properties": {
                        "totalIncome": { "type": "number" },
                        "totalExpenses": { "type": "number" },
                        "netSavings": { "type": "number" },
                        "savingsRate": { "type": ["number", "null"] },
                        "needsTotal": { "type": "number" },
                        "wantsTotal": { "type": "number" },
                        "savingsTotal": { "type": "number" },
                        "needsPercent": { "type": "number" },
                        "wantsPercent": { "type": "number" },
                        "savingsPercent": { "type": "number" }
                    }
                },
                "categoryBreakdown": { "type": "array" },
                "monthlyTrend": { "type": "array" },
                "dailySpending": { "type": "array" },
                "recurringCharges": { "type": "array" },
                "transactions": { "type": "array" },
                "insights": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "required": ["icon", "text"],
                        "properties": {
                            "icon": { "type": "string" },
                            "text": { "type": "string" }
                        }
                    },
                    "minItems": 3,
                    "maxItems": 7
                },
                "budget": { "type": ["object", "null"] }
            }
        },
        "validation": {
            "type": "object",
            "required": ["checksPass"],
            "properties": {
                "transactionAmountSum": { "type": "number" },
                "incomeSum": { "type": "number" },
                "expenseSum": { "type": "number" },
                "categoryTotalsSum": { "type": "number" },
                "checksPass": { "type": "boolean" },
                "discrepancies": { "type": "array", "items": { "type": "string" } }
            }
        },
        "error": { "type": ["string", "null"] }
    }
}
```

---

## Contract 7: Orchestrator → Renderer

```json
{
    "$schema": "http://json-schema.org/draft-07/schema#",
    "title": "RendererInput",
    "type": "object",
    "required": ["data"],
    "properties": {
        "data": {
            "type": "object",
            "description": "The complete DATA object from the Analyst"
        },
        "render_options": {
            "type": "object",
            "properties": {
                "theme": { "type": "string", "enum": ["dark", "light"], "default": "dark" },
                "title_override": { "type": ["string", "null"] },
                "hide_sections": {
                    "type": "array",
                    "items": { "type": "string", "enum": ["header", "donut", "needs_wants", "income_expense", "daily_timeline", "budget_actual", "recurring", "transactions", "insights", "flagged"] }
                },
                "highlight_category": { "type": ["string", "null"] }
            }
        }
    }
}
```

---

## Contract 8: Renderer → Orchestrator (Renderer Output)

```json
{
    "$schema": "http://json-schema.org/draft-07/schema#",
    "title": "RendererOutput",
    "type": "object",
    "required": ["status", "html"],
    "properties": {
        "status": { "type": "string", "enum": ["success", "error"] },
        "html": {
            "type": "string",
            "description": "Complete self-contained HTML file as a string"
        },
        "file_size_bytes": { "type": "integer" },
        "sections_rendered": {
            "type": "array",
            "items": { "type": "string" }
        },
        "error": { "type": ["string", "null"] }
    }
}
```
