package io.github.wz211206.shijian;

import android.app.Activity;
import android.os.*;
import android.content.Intent;
import android.net.Uri;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    private WebView web;
    private String file;
    private static final String ORIGIN="https://shijian.invalid/";
    private void notice(String message){
        runOnUiThread(()->Toast.makeText(this,message,Toast.LENGTH_SHORT).show());
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        FrameLayout frame=new FrameLayout(this);
        web=new WebView(this);
        frame.addView(web);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_SECURE,WindowManager.LayoutParams.FLAG_SECURE);
        if(Build.VERSION.SDK_INT<35){
            getWindow().setStatusBarColor(0xff173e39);
            getWindow().setNavigationBarColor(0xff173e39);
        }
        frame.setBackgroundColor(0xff173e39);
        if(Build.VERSION.SDK_INT>=35)frame.setOnApplyWindowInsetsListener((v,w)->{
            android.graphics.Insets s=w.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
            v.setPadding(s.left,s.top,s.right,s.bottom);return WindowInsets.CONSUMED;
        });
        setContentView(frame);
        WebSettings s=web.getSettings();
        s.setDomStorageEnabled(true);s.setJavaScriptEnabled(true);
        s.setAllowContentAccess(false);s.setAllowFileAccess(false);
        s.setGeolocationEnabled(false);s.setBlockNetworkLoads(true);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
        });
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Bridge(),"Paper");
        try(InputStream in=getAssets().open("index.html")){
            web.loadDataWithBaseURL(ORIGIN,read(in),"text/html","UTF-8",null);
        }catch(IOException ex){notice("页面加载失败");finish();}
    }
    private static String read(InputStream in)throws IOException{
        if(in==null)throw new IOException();
        try(ByteArrayOutputStream data=new ByteArrayOutputStream()){
            byte[] buffer=new byte[8192];int n;
            while((n=in.read(buffer))!=-1){
                if(data.size()+n>12000000)throw new IOException();
                data.write(buffer,0,n);
            }
            return data.toString("UTF-8");
        }
    }
    public final class Bridge {
        @JavascriptInterface public void open(){
            runOnUiThread(()->{
                try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE),42);}
                catch(Exception e){notice("无法打开文件选择器");}
            });
        }
        @JavascriptInterface public void save(String data,String name){
            if(name==null||!name.matches("Shijian([0-9-]*\\.json|-Diary-[0-9-]+\\.txt|\\.ics)"))return;
            runOnUiThread(()->{
                try{file=data;
                    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType(name.endsWith(".ics")?"text/calendar":name.endsWith(".txt")?"text/plain":"application/json")
                        .addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_TITLE,name),43);
                }catch(Exception e){file=null;notice("无法创建文件");}
            });
        }
    }
    @Override protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        Uri u=data==null?null:data.getData();
        if(result!=RESULT_OK||u==null||!"content".equals(u.getScheme())){file=null;return;}
        String output=file;file=null;
        new Thread(()->{
            try{
                if(code==42){
                    try(InputStream stream=getContentResolver().openInputStream(u)){
                        String text=JSONObject.quote(read(stream)).replace("\u2028","\\u2028").replace("\u2029","\\u2029");
                        runOnUiThread(()->{if(!isDestroyed())web.evaluateJavascript("window.readBackup("+text+")",null);});
                    }
                }else if(code==43&&output!=null){
                    try(OutputStream stream=getContentResolver().openOutputStream(u,"wt")){
                        stream.write(output.getBytes("UTF-8"));
                    }
                    notice("文件已保存");
                }
            }catch(Exception e){notice("文件操作失败，请检查文件和存储空间");}
        }).start();
    }
    @Override public void onBackPressed(){web.evaluateJavascript("window.back && window.back()",v->{if(!"true".equals(v))moveTaskToBack(true);});}
    @Override protected void onPause(){web.evaluateJavascript("window.lockPrivate && window.lockPrivate()",null);web.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();web.onResume();}
    @Override protected void onDestroy(){web.destroy();super.onDestroy();}
}
