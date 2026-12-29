package com.yiliao;

import com.yiliao.config.Problem;
import com.yiliao.service.CatalogService;
import com.yiliao.service.impl.CompanyServiceImpl;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import java.util.Map;
import static com.yiliao.entity.Catalog.COMPANY;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class DeleteConflictTest {
    @Test void recountAfterForeignKeyConflict(){
        CatalogService catalog=mock(CatalogService.class);
        doThrow(new DataIntegrityViolationException("foreign key")).when(catalog).delete(COMPANY,12);
        var changed=new Problem(409,"COMPANY_IN_USE","仍有资料引用");
        changed.body.put("references",Map.of("policies",1L,"drugs",2L));
        doThrow(changed).when(catalog).checkReferences(COMPANY,12);
        var service=new CompanyServiceImpl(catalog);
        assertSame(changed,assertThrows(Problem.class,()->service.delete(12)));
        var order=inOrder(catalog);
        order.verify(catalog).delete(COMPANY,12);
        order.verify(catalog).checkReferences(COMPANY,12);
    }
}
