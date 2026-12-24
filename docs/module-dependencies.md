# Ganachly OS — Module Dependencies

Strict layered DAG — zero circular imports. Cross-module access is allowed **only** via `@/modules/<module>` (`index.ts`), enforced by ESLint `no-restricted-imports`.

```mermaid
flowchart TD
    subgraph L4["Layer 4: Intelligence & Admin"]
        DASH["dashboard"]
        REP["reports"]
        AI["ai-assistant"]
        DOCS["documents"]
        AUDIT["audit-logs"]
    end

    subgraph L3["Layer 3: Financial & Tax"]
        FIN["finance"]
        GST["gst"]
    end

    subgraph L2["Layer 2: Operational"]
        ORD["orders"]
        POS["pos"]
        REC["recipes"]
        PROD["production"]
        PUR["purchases"]
        EVT["events"]
        MKT["marketing"]
    end

    subgraph L1["Layer 1: Master Data"]
        CAT["products"]
        CUST["customers"]
        INV["inventory"]
        EMP["employees"]
        AST["assets"]
        SET["settings"]
        NOTIF["notifications"]
    end

    subgraph L0["Layer 0: Shared Core (src/lib, src/config)"]
        CORE["env | errors | logger | decimal | datetime | gst | feature-flags | supabase"]
    end

    L4 --> L3
    L4 --> L2
    L4 --> L1
    POS --> ORD
    POS --> FIN
    POS --> GST
    POS --> INV
    ORD --> CAT
    ORD --> CUST
    ORD --> MKT
    ORD --> INV
    ORD --> FIN
    ORD --> GST
    REC --> CAT
    REC --> INV
    PROD --> REC
    PROD --> INV
    PROD --> ORD
    PROD --> EMP
    PROD --> FIN
    PUR --> INV
    PUR --> FIN
    PUR --> GST
    EVT --> INV
    EVT --> CAT
    EVT --> FIN
    MKT --> CUST
    GST --> FIN
    L3 --> L0
    L2 --> L0
    L1 --> L0
```
