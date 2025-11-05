import * as React from 'react';
import {
    Box,
    TableCell,
    Tooltip,
    Typography,
    Zoom,
} from '@material-ui/core';
import useStyles from './styles';
import { icons,images } from '@assets/index';
import {showStatusWithCode, showStatusWork} from '@commons/utils';
import { PieChartCustom} from '@helpers/index';
import {colors} from '@constants/colors';

function TableCellIcon(props) {
    const {
        isProcessCell, isAvatarCell, isStatusCell,isTypeWorkCell,
        isLevelWorkCell,contentCell,iconCell,valueCell,
        propsStatus,iconStyles,txtStyles,listIconCell,departmentName,email,
        hiddenAvatar, position,isShowWithCode,hiddenTooltip,isDefaultImpact,isDefaultLevel,isStatusWork,
        ...otherProps
    } = props;
    const classes = useStyles();
    const statusWork = isStatusCell && showStatusWork(propsStatus) ;
    const statusWithCode =  isStatusCell && showStatusWithCode(propsStatus);
    return (
        <React.Fragment style={{display:'flex',alignItems: position ? position : 'center'}}>
            {
                isTypeWorkCell ? 
                    <Box
                        className={classes.titleDetailStatus}>
                        <Tooltip
                            title={contentCell || ''}
                            arrow
                            placement='top'
                            TransitionComponent={Zoom}
                            classes={{ popper: classes.customTooltip }}
                        >
                            <img className={classes?.iconTypeCell} 
                                style={iconStyles}
                                src={icons[iconCell]}/>
                        </Tooltip>
                    </Box>
                    : ''    
            }
            {
                isAvatarCell ? 
                    <Box 
                        className={classes.titleDetail}>
                        {
                            !hiddenTooltip ?
                        <Tooltip
                            title={
                                <ShowToolTipInfo
                                    name={contentCell}
                                    departmentName={departmentName}
                                    email={email}
                                />
                            }
                            arrow
                            placement='top-start'
                            TransitionComponent={Zoom}
                        >
                            {
                                iconCell &&
                                <img className={classes?.iconCell} 
                                src={iconCell ?`${iconCell}`: images?.avatarDefault}/>
                            }
                        </Tooltip> : 
                        <>
                            {
                                !hiddenAvatar && iconCell && 
                                <img className={classes?.iconCell} 
                                src={iconCell ?`${iconCell}`: images?.avatarDefault}/>
                            }
                        </>
                        }
                        <Typography style={{fontSize:14,fontWeight:'500',paddingLeft:7,
                            alignSelf:'center'}}>
                            {contentCell}
                        </Typography>
                    </Box>
                    : ''    
            }
            {
                isProcessCell ? 
                    <Box 
                        className={classes.titleDetailProcess}>
                        <Tooltip
                            title={contentCell || ''}
                            arrow
                            placement='top-start'
                            TransitionComponent={Zoom}
                        >
                            <Typography style={{
                                fontSize:14,fontWeight:'400',
                                color:colors?.black ,
                            }}>Còn 4h</Typography>
                            {/* <PieChartCustom
                                percent={valueCell}
                                pieStyles={{height:30}}
                            /> */}
                        </Tooltip>
                    </Box>
                    : ''    
            }
            {
                isLevelWorkCell && 
                    <Box className={classes.boxIcon}>
                        {
                            listIconCell && Array.isArray(listIconCell) && 
                            listIconCell.map(item=>(
                                <Tooltip
                                    title={item?.label || ''}
                                    placement="top"
                                    TransitionComponent={Zoom}
                                >
                                    <img className={classes.iconDetailStyle} src={icons[item?.icon]}/>
                                </Tooltip>
                            ))
                        }
                    </Box> 
            }
            {
                isDefaultImpact && 
                    <Box className={classes.boxIcon}>
                        {
                            listIconCell && Array.isArray(listIconCell) && 
                            listIconCell.map(item=>(
                                <Tooltip
                                    title={item?.label || ''}
                                    placement="top"
                                    TransitionComponent={Zoom}
                                >
                                    <Box display="flex" alignItems="center" style={{gap: '6px'}}>
                                        {item?.icon && <img className={classes.iconDetailStyle} src={icons[item?.icon]}/>}
                                        <Typography style={{ color: '#151515', fontSize: 16, fontWeight: 400 }}>
                                            {item?.shortLabel}
                                        </Typography>
                                    </Box>
                                </Tooltip>
                            ))
                        }
                    </Box> 
            }
            {
                isStatusWork && 
                    <Box className={classes.boxIcon}>
                        {
                            listIconCell && Array.isArray(listIconCell) && 
                            listIconCell.map(item=>(
                                <Tooltip
                                    title={item?.label || ''}
                                    placement="top"
                                    TransitionComponent={Zoom}
                                >
                                    <Box display="flex" alignItems="center" style={{gap: '6px'}}>
                                        {item?.icon && <img className={classes.iconDetailStyle} src={icons[item?.icon]}/>}
                                        <Typography style={{ ...txtStyles }}>
                                            {item?.shortLabel}
                                        </Typography>
                                    </Box>
                                </Tooltip>
                            ))
                        }
                    </Box> 
            }
            {
                isDefaultLevel && 
                    <Box className={classes.boxIcon}>
                        {
                            listIconCell && Array.isArray(listIconCell) && 
                            listIconCell.map(item=>(
                                <Tooltip
                                    title={item?.label || ''}
                                    placement="top"
                                    TransitionComponent={Zoom}
                                >
                                    <Box display="flex" alignItems="center" style={{gap: '6px'}}>
                                        {item?.icon && <img className={classes.iconDetailStyle} src={icons[item?.icon]}/>}
                                        <Typography style={{ color: '#151515', fontSize: 16, fontWeight: 400 }}>
                                            {item?.shortLabel}
                                        </Typography>
                                    </Box>
                                </Tooltip>
                            ))
                        }
                    </Box> 
            }
            {
                isStatusCell ? 
                    <Box className={classes.boxIcon}>
                        <Tooltip
                            title={contentCell || ''}
                            placement="top"
                            TransitionComponent={Zoom}
                        >
                            <Box className={classes?.boxStatusWork}
                                style={{backgroundColor: isShowWithCode ?  statusWithCode?.color : statusWork?.color }}
                            >
                                <Typography className={classes?.titleStatus}>{isShowWithCode ? statusWithCode?.label :statusWork?.label}</Typography>
                            </Box>
                        </Tooltip>
                    </Box> : ''
            }
        </React.Fragment>
    );
}
export default (React.memo(TableCellIcon));
 
const ShowToolTipInfo =(props)=>{
    const classes = useStyles();
    const {name,departmentName,email}=props;
    return (
        <Box className={classes?.boxTooltips}>  
            <Box className={classes?.boxPhone}>
                <Typography className={classes?.subTitleTooltips}>
                    {name}
                </Typography>
            </Box>
            {/* <Box className={classes?.boxPhone}>
                <img className={classes?.iconTooltips}
                    src={icons?.departmentIcon}/>
                <Typography className={classes?.tooltipsTitle}>
                    {departmentName}
                </Typography>
            </Box> */}
            <Box className={classes?.boxPhone}>
                <img className={classes?.iconTooltips}
                    src={icons?.mailIcon}/>
                <Typography className={classes?.tooltipsTitle}>
                    {email}
                </Typography>
            </Box>
        </Box>
    );
};