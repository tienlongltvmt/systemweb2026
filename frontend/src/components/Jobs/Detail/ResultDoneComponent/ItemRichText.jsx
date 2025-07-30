import { Box, Typography } from '@material-ui/core';
import DOMPurify from 'dompurify';
import React,{ useState } from 'react';
import useStyles from './styles';

const ItemRichText = (props) => {
    const classes = useStyles()

    const { text } = props
    const [isLoadMore,setIsLoadMore] = useState(false)
    const concatStringByTags = (string,tags)=>{
      const tagLowCase = tags.toLowerCase()
      switch (tagLowCase) {
          case 'p':
          case 'strong':
          case 'em':
          case 'li':
          case 'ul':
          case 'p':
          case 'pre':
              return `${string}</${tagLowCase}>`
      
          default:
              return string;
      }
  }
  
  const createMarkup=(string, buttonShow)=> {
      if(string && typeof string === 'string' && string.length>400){
          let stringTmp = string.toString().slice(0,400)
          var temp = document.createElement("div");
          temp.innerHTML = stringTmp;
          let all = temp.getElementsByTagName("*");
          let tags = [];
          for (var i = 0, max = all.length; i < max; i++) {       
              let tagName = all[i].tagName;
              const indexTags =tags.findIndex(item=>item?.tags==tagName)
              if (indexTags == -1) {
                  tags.unshift({
                  tags:tagName,
                  count:1
                  });
              }else{
                  tags[indexTags].count +=1 
              }
          }
          tags && tags.length>0 && 
          tags.map(item=>{
          if(Math.floor(item?.count%2)!==0){
             return stringTmp= concatStringByTags(stringTmp,item?.tags)
          }
          })
          return stringTmp   
      }
      return string    
    
   };
  
   const createMarkupLess = (content) => {
      let stringTmp = content.toString()
      return stringTmp;
   }
  
   const loadMore = () =>{
       if(!isLoadMore){
          return <span id="loadMore" style={{color:"#4c91e1", cursor: "pointer"}} onClick={()=>setIsLoadMore(!isLoadMore)} >Xem thêm</span>
       }
       return <span  style={{color:"#4c91e1", cursor: "pointer"}} onClick={()=>setIsLoadMore(!isLoadMore)}>Thu gọn</span>
   }


    return (
      <Box  className={classes.boxDetail} >
      <Typography className={classes.textWrap}>
      {
      String(text) && text?.length > 400 && !isLoadMore ? 
         <div>  
           <div 
              className={classes?.richText}
              dangerouslySetInnerHTML={{__html: createMarkup(DOMPurify.sanitize(text))}}
          />
            {loadMore()}
          </div>
          : isLoadMore && text?.length > 400? (
              <Typography className={classes.subText}>
               <div  
               className={classes?.richText}
               dangerouslySetInnerHTML={
                   {__html: createMarkupLess(DOMPurify.sanitize(text))}} 
                   style={{marginBottom:10}}
                   >
              </div>
              {loadMore()}
              </Typography>
            ) : String(text) !== '' ? 
              <div  className={classes?.richText} dangerouslySetInnerHTML={{__html: DOMPurify.sanitize(text)}} style={{marginBottom:10}}/>
               : ''
      }
      </Typography>
  </Box>
    );
};
 
export default ItemRichText
