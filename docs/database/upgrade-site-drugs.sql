CREATE TABLE IF NOT EXISTS site_drug(
 site_id BIGINT NOT NULL,
 drug_id BIGINT NOT NULL,
 quantity INT NOT NULL CHECK (quantity >= 0),
 PRIMARY KEY(site_id,drug_id),
 FOREIGN KEY(site_id) REFERENCES sale_site(id),
 FOREIGN KEY(drug_id) REFERENCES drug(id)
);
