BEGIN;

WITH ranked AS (
    SELECT
        ctid,
        row_number() OVER (
            PARTITION BY "contractId"
            ORDER BY "isMainTenant" DESC, ctid
        ) AS rn
    FROM public."ContractTenant"
)
DELETE FROM public."ContractTenant" ct
USING ranked
WHERE ct.ctid = ranked.ctid AND ranked.rn > 1;

UPDATE public."ContractTenant" ct
SET "isMainTenant" = true
WHERE ct."isMainTenant" = false
  AND NOT EXISTS (
      SELECT 1
      FROM public."ContractTenant" main
      WHERE main."contractId" = ct."contractId"
        AND main."isMainTenant" = true
  );

ALTER TABLE public."ContractTenant"
    DROP CONSTRAINT IF EXISTS "ContractTenant_contractId_key";

ALTER TABLE public."ContractTenant"
    ADD CONSTRAINT "ContractTenant_contractId_key" UNIQUE ("contractId");

COMMIT;
