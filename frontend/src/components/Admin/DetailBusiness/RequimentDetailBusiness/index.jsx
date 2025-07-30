import React,{useEffect,useState} from 'react';
import useStyles from './styles';
import { Box, } from '@material-ui/core';
import {ListItem,ListItemText,ListItemIcon} from '@material-ui/core';
import Checkbox from '@material-ui/core/Checkbox';
import {CollapseTaskComponent,ProcessLoading} from '@helpers/index';
import {icons} from '@assets';
import {colors} from '@constants/colors';
import {useSelector} from 'react-redux';

function RequirementDetailBusiness(props) {
    const {dataRequirement,handleChangeDataWorkList} = props;
    const classes = useStyles();
    const isGetWorkDetail = useSelector(state=> state?.work?.status?.isGetWorkDetail);
    const isWorkDetailContent = useSelector(state=> state?.work?.status?.isWorkDetailContent);

    return (
        <CollapseTaskComponent
            title="Yêu cầu"
            defaultShow={true}
        >
            {!isGetWorkDetail&& ! isWorkDetailContent &&
                dataRequirement && dataRequirement.map((item,index)=>{
                const labelId = `checkbox-list-label-${index}`;
                return(
                    <ListItem key={index} role={undefined} 
                        dense button onClick={()=>handleChangeDataWorkList(index)}
                        className={classes.listItem}>
                        <ListItemIcon>
                            <Checkbox
                                // edge="end"
                                icon={<img src={icons?.checkBoxNew} alt='' />}
                                checkedIcon={<img src={icons?.checkedBoxNew} alt='' />}
                                checked={item?.completed}
                                // tabIndex={1}
                                // disableRipple
                                inputProps={{ 'aria-labelledby': labelId }}
                            />
                        </ListItemIcon>
                        <ListItemText className={classes.listText} 
                            id={labelId} primary={`[${item?.code}] ${item?.name}`} />
                    </ListItem>
                );
            })
            }
            <Box style={{width:'100%',display:'flex',
                alignItems:'center',justifyContent:'center',
                paddingTop:20}}>
                <ProcessLoading
                    isLoading={isGetWorkDetail || isWorkDetailContent}
                />
            </Box>
        </CollapseTaskComponent>
    );
}
export default RequirementDetailBusiness;