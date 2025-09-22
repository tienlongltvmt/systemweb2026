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
import { showStatusWorkNew} from '@commons/utils';
import { PieChartCustom} from '@helpers/index';
import {colors} from '@constants/colors';

function TableCellIconNew(props) {
    const {
        isProcessCell, isAvatarCell, isStatusCell,isTypeWorkCell,
        isLevelWorkCell,contentCell,iconCell,valueCell,
        propsStatus,iconStyles,listIconCell,departmentName,email,
        hiddenAvatar, position,isShowWithCode,
        ...otherProps
    } = props;
    const classes = useStyles();

    const statusWork = isStatusCell && showStatusWorkNew(propsStatus) ;
    return (
        <React.Fragment style={{display:'flex',alignItems: position ? position : 'center'}}>

                    <Box className={classes.boxIcon}>
                        <Tooltip
                            title={contentCell || ''}
                            placement="top"
                            TransitionComponent={Zoom}
                        >
                            <Box className={classes?.boxStatusWork}
                                style={{backgroundColor:  statusWork?.color, color: statusWork?.colorText }}
                            >
                                <Typography className={classes?.titleStatus}>{statusWork?.label}</Typography>
                            </Box>
                        </Tooltip>
                    </Box> 
        </React.Fragment>
    );
}
export default (React.memo(TableCellIconNew));
 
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
            <Box className={classes?.boxPhone}>
                <img className={classes?.iconTooltips}
                    src={icons?.departmentIcon}/>
                <Typography className={classes?.tooltipsTitle}>
                    {departmentName}
                </Typography>
            </Box>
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