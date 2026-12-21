#include <node_api.h>
#ifdef ACCELERATE_NEW_LAPACK
#include <vecLib/cblas_new.h>
#else
#include <cblas.h>
#endif
#include <limits.h>
static napi_value noop(napi_env env,napi_callback_info info) {
  napi_value result;
  napi_get_undefined(env,&result);
  return result;
}
static napi_value dot(napi_env env,napi_callback_info info) {
  napi_value args[2],result;
  size_t argc=2,n[2];
  void *data[2];
  napi_typedarray_type type;
  if(napi_get_cb_info(env,info,&argc,args,NULL,NULL)!=napi_ok || argc!=2) goto invalid;
  for(int i=0;i<2;++i)
    if(napi_get_typedarray_info(env,args[i],&type,&n[i],&data[i],NULL,NULL)!=napi_ok ||
       type!=napi_float64_array || !data[i]) goto invalid;
  if(n[0]!=n[1] || n[0]>INT_MAX) goto invalid;
  napi_create_double(env,cblas_ddot((int)n[0],data[0],1,data[1],1),&result);
  return result;
invalid:
  napi_throw_type_error(env,NULL,"expected matching doubles");
  return NULL;
}
NAPI_MODULE_INIT() {
  napi_property_descriptor methods[]={{.utf8name="dot",.method=dot},{.utf8name="noop",.method=noop}};
  napi_define_properties(env,exports,2,methods);
  return exports;
}
