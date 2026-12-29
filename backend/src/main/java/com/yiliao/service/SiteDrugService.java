package com.yiliao.service;

import com.yiliao.config.Problem;
import com.yiliao.entity.Catalog;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import java.util.Map;

@Service
@Transactional
public class SiteDrugService {
    private final JdbcTemplate db;
    private final CatalogService catalog;

    public SiteDrugService(JdbcTemplate db,CatalogService catalog){
        this.db=db;
        this.catalog=catalog;
    }

    @Transactional(readOnly=true,isolation=Isolation.REPEATABLE_READ)
    public Object list(long siteId){
        var site=catalog.detail(Catalog.SALE_SITE,siteId);
        var rows=db.query("""
            SELECT d.id,d.name,d.spec,c.name,s.quantity FROM site_drug s
            JOIN drug d ON d.id=s.drug_id JOIN company c ON c.id=d.company_id
            WHERE s.site_id=? ORDER BY d.id
            """,(r,i)->Map.of("id",r.getLong(1),"name",r.getString(2),"spec",r.getString(3),
                              "companyName",r.getString(4),"quantity",r.getInt(5)),siteId);
        return Map.of("site",site,"items",rows);
    }

    private int quantity(Object value){
        if(!(value instanceof Integer n)||n<0)
            throw Problem.invalid("quantity","数量必须是 0 到 2147483647 之间的整数");
        return n;
    }

    public void add(long siteId,long drugId,Object value){
        int n=quantity(value);
        catalog.detail(Catalog.SALE_SITE,siteId);
        catalog.detail(Catalog.DRUG,drugId);
        try{
            db.update("INSERT INTO site_drug(site_id,drug_id,quantity) VALUES(?,?,?)",siteId,drugId,n);
        }catch(DuplicateKeyException e){
            throw new Problem(409,"ALREADY_ADDED","本店已添加该药品，请直接调整数量");
        }
    }

    // 以用户打开表单时的数量为条件，避免覆盖其他会话的调整。
    private void checkWrite(int affected){
        if(affected==0)throw new Problem(409,"STOCK_CHANGED","本店药品清单已变化，请核对最新数量后重试");
    }

    public void change(long siteId,long drugId,Object value,Object previous){
        checkWrite(db.update("UPDATE site_drug SET quantity=? WHERE site_id=? AND drug_id=? AND quantity=?",
            quantity(value),siteId,drugId,quantity(previous)));
    }

    public void remove(long siteId,long drugId,int previous){
        checkWrite(db.update("DELETE FROM site_drug WHERE site_id=? AND drug_id=? AND quantity=?",
            siteId,drugId,quantity(previous)));
    }
}
