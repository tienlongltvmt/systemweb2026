import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';
import { BorderBottom } from '@material-ui/icons';

export default makeStyles((theme) => ({
    TableContainer:{
        width: '100%',
        display: 'block',
        height: '100%',
        overflowX: 'auto',
    },
    customTableContainer: {
        overflowX: 'initial'
    },
    resizing:{
        display: 'inline-block',
        background: '#F3F6F9',
        width: 5,
        height: '100%',
        position: 'absolute',
        right: 0,
        top: 0,
        transform: 'translateX(50%)',
        zIndex: 1,
        '&:hover': {
            backgroundColor: '#bdbdbd'
        }
    },
    tableHeader:{
        width: '100%'
    },
    tableBody:{
        width: '100%',
    },
    TableCellBody: {
        height:'45px',
        cursor: 'pointer',
        fontSize: 14,
        fontWeight: '400',
        color:colors?.black,
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
    },
    TableCellHeader:{
        fontSize: 14, fontWeight: '500',
        color:colors?.skyGray,
        // overflow: 'hidden',
        whiteSpace: 'nowrap',
        // textOverflow: 'ellipsis',
        paddingTop:5,
        backgroundColor:colors?.white,
        borderBottomWidth:1,borderColor:'#8A8A8A',
        borderStyle:'solid',
        '&:hover': {
            backgroundColor:colors?.white,
        },
    },
    TableRowData: {
        width:'90%',height:45,
        borderWidth: '1px !important', borderColor: 'red !important ',
        borderStyle: 'solid !important',
        // borderSpacing: '0 5px !important',
        // borderCollapse: 'separate !important',
    },
    root: {
        padding: 10
    },
    div:{
        // width:24,
    },
    TableRowHeader:{
        width: '100% !important',
        height: '50px',
        backgroundColor: 'white',
    },
    TableBody:{
        borderBottomWidth:1,
        borderColor:colors?.skyGray,
        borderStyle:'solid',
            
        '& .MuiTableBody-root':{
            borderBottomWidth:1,
            borderColor:colors?.skyGray,
            borderStyle:'solid',
        }
    },
    tableRowBody:{
        border: '1px solid black'
    },
    inputStyles:{
        width: '100%',
        border: 'none',
        '&:focus': {
            outline: 'none',
            border : `1px solid ${colors.borderColorInput}`,
            height: '100%'
        }
    },
    iconArrow:{
        cursor :'pointer'
    }
}));
