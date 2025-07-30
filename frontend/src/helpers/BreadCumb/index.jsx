import React from 'react'
import Typography from '@mui/material/Typography';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Link from '@mui/material/Link';
import {PATH_ROUTE} from '@constants/pathRoute';
import useStyles from './style';

 const  BreadCumbHelper = (props) => {
    const classes = useStyles()
     const { id,name, flag , k , length } = props
    const isLastChild =  k === length - 1 ? true : false
    return (
        <div role="presentation" >

            <Breadcrumbs aria-label="breadcrumb" className={classes.root}>
      {
        // cái này cần be trả về list thì sẽ hợp lí hơn vì các page chuyển tiếp cần check cờ flag_approved 
        isLastChild  ?  
          <Typography color="text.primary">{name}</Typography>
          :
          <>
            {
                flag === true ?  <Link  color="inherit" href={`${PATH_ROUTE.detailRequestNew}/${id}`}>
                {name}&nbsp;/&nbsp;
                </Link> : 
                <Link  color="inherit" href={`${PATH_ROUTE.detailRequestNew}/${id}`}>
                {name}&nbsp;/&nbsp;
                </Link>
            }
           </>
      }
            </Breadcrumbs>
         </div>
    )
}
export default BreadCumbHelper