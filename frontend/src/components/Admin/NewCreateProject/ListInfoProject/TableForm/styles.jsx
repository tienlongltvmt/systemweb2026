import { makeStyles } from '@material-ui/core/styles';
import FONT_CONST from '@constants/fontSize';

export default makeStyles((theme) => ({
    bodyTableForm:{
        "& .rmdp-container":{
            marginTop:6
        },
        "& .MuiTableCell-root":{
            verticalAlign: "top",
        },
        "& .rmdp-container":{
            marginTop:0
        }
    },
    tableView:{
        fontSize: 14,
        lineHeight: '20px',
        fontWeight: 500,
        fontFamily: 'Noto Sans,sans-serif',
        "& .MuiTypography-root":{
            fontSize: 14,
            lineHeight: '20px',
            fontWeight: 500,
            fontFamily: 'Noto Sans,sans-serif',
        }
    },
    required: {
        color: '#F64E60',
    },
}));
