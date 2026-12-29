package com.yiliao.service;

import com.yiliao.config.Problem;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.*;
import org.springframework.web.multipart.MultipartFile;
import javax.imageio.ImageIO;
import java.nio.file.*;
import java.io.*;
import java.util.*;

@Service
public class ImageStore {
    private final Path root;
    ImageStore(@Value("${app.images}") String dir){root=Path.of(dir).toAbsolutePath().normalize();}
    public Path resolve(String name){
        if(name==null||!name.matches("[a-f0-9-]+\\.(jpg|png)"))throw Problem.missing();
        return root.resolve(name);
    }
    private void clean(String name){
        if(name==null)return;
        try{Files.deleteIfExists(resolve(name));}
        catch(Exception e){System.err.println("图片清理失败 "+name);}
    }
    public void onCompletion(String added,String obsolete){
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization(){
            public void afterCompletion(int status){
                if(status==STATUS_COMMITTED)clean(obsolete);
                if(status==STATUS_ROLLED_BACK)clean(added);
            }
        });
    }
    public String save(MultipartFile file,String old)throws IOException{
        if(file==null)return old;
        if(file.getSize()>5242880)throw new Problem(413,"TOO_LARGE","图片不能超过 5 MB");
        String name=Objects.toString(file.getOriginalFilename(),"").toLowerCase(Locale.ROOT);
        Problem bad=new Problem(415,"FORMAT","请选择扩展名与内容相符的 JPEG 或 PNG 图片");
        if(file.isEmpty()||!name.matches(".*\\.(png|jpe?g)"))throw bad;
        boolean png=name.endsWith(".png");
        try(var stream=ImageIO.createImageInputStream(file.getInputStream())){
            var readers=ImageIO.getImageReaders(stream);
            if(!readers.hasNext())throw bad;
            var reader=readers.next();
            try{
                reader.setInput(stream);
                if(!reader.getFormatName().equalsIgnoreCase(png?"png":"jpeg")||
                   (long)reader.getWidth(0)*reader.getHeight(0)>32000000||reader.read(0)==null)throw bad;
            }finally{reader.dispose();}
        }catch(IOException|IllegalArgumentException e){throw bad;}
        String next=UUID.randomUUID()+(png?".png":".jpg");
        Files.createDirectories(root);
        onCompletion(next,old);
        try(var in=file.getInputStream()){Files.copy(in,resolve(next));}
        return next;
    }
}
