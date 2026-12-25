-- Mở khóa ở ghép: 1 hợp đồng được có nhiều người thuê (1 người chính + nhiều người ở ghép).
-- Giữ partial unique index để mỗi hợp đồng chỉ có tối đa 1 người thuê chính.
BEGIN;

ALTER TABLE public."ContractTenant"
    DROP CONSTRAINT IF EXISTS "ContractTenant_contractId_key";

-- Chuẩn hoá lại cờ người chính: mỗi hợp đồng đúng 1 dòng isMainTenant = true.
WITH ranked AS (
    SELECT
        ctid,
        row_number() OVER (
            PARTITION BY "contractId"
            ORDER BY "isMainTenant" DESC, ctid
        ) AS rn
    FROM public."ContractTenant"
)
UPDATE public."ContractTenant" ct
SET "isMainTenant" = (ranked.rn = 1)
FROM ranked
WHERE ct.ctid = ranked.ctid;

CREATE UNIQUE INDEX IF NOT EXISTS "ContractTenant_one_main_per_contract"
    ON public."ContractTenant" USING btree ("contractId")
    WHERE ("isMainTenant" = true);

COMMIT;
