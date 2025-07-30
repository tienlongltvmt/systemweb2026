import { makeStyles } from '@material-ui/core/styles';
import FONT_CONST from '@constants/fontSize';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        "& .MuiTableContainer-root":{
            height:'unset !important'
        },
        "& .MuiTableRow-root":{
            "&:hover":{
                backgroundColor:'unset !important',
            },
        },
        "& .MuiTableHead-root":{
            '& .MuiTableCell-root':{
                padding: '0px 8px',
            }
        },
        '& .MuiTableCell-root':{
            padding: '4px 8px',
            cursor:'unset !important',
            "&:last-child": {
                width:101,
            },
        }
    },
    rootCreate: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        "& .MuiTableRow-root":{
            "&:hover":{
                backgroundColor:'unset !important',
            },
            "&:first-child":{
                '& .MuiTableCell-root':{
                    paddingTop:13,
                }
            }
        },
        "& .MuiTableHead-root":{
            '& .MuiTableCell-root':{
                paddingTop: "0 !important"
            }
        },
    },
    clone:{
        '& .MuiTextField-root':{
            height:36,
            minHeight:36,
            borderRadius: 10
        },
        '& .MuiInputBase-root ':{
            height:36,
            minHeight:36,
                "&::placeholder":{
                    fontFamily: 'Roboto',
                    fontStyle: "normal",
                    fontWeight: 400,
                    fontSize: 14,
                    lineHeight: "20px;",
                    display: "flex;",
                    alignItems: "center",
                    color: "#7E7E7E",
                }
        }
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 14,
        marginTop: 0,
    },
    btnAddReturn:{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "8px 16px,",
        width: 69,
        height: 36,
        background: "#D8D8D8;",
        borderRadius: 10,
        fontFamily: 'Roboto',
        fontStyle: "normal",
        fontWeight: 500,
        fontSize: 14,
        lineHeight: "20px",
        color: "#343434",
        cursor:'pointer'
    },
    divAction:{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
    }
}));
