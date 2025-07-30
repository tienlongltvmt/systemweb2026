import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    container: {
        
    },
    itemBox:{
        padding : '0 18px',
        paddingBottom: 10
    },
    titleBox:{
        fontSize: 14,
        fontWeight: 700,
        color :'#000000',
        marginTop: 10,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis'
    },
    boxLeft:{
        display:'flex',
        marginTop: 7
    },
    headerBox: {
        display: 'flex',
        justifyContent: 'space-between',
    },
    titleLeft:{
        color: '#000000',
        fontWeight: 400,
        fontSize: 14,
        marginLeft: 9,
    },
    boxRight:{
        float: 'right',
    },
    itemBoxRight:{
        cursor:'pointer',
    },
    boxRightName:{
        padding:'8px  0px',
        textAlign:'center',
        color: '#000000',
        fontSize: 12,
        fontWeight: 400
    },
    dividerCustom:{
        marginTop:22
    },
    boxIcon:{
        textAlign:'center',
        backgroundColor: '#F8BD13',
        width: 84,
        fontSize: 14,
        color: '#ffffff',
        borderRadius: 5,
        marginTop: 25,
        cursor:'pointer'
    },
    timeLeft: {
        fontSize: 12,
        color: '#B2B2B2',
        marginTop: 10,
        width: 40
    },
    label: {
        fontSize: 12,
        color: '#B2B2B2'
    },
    iconLeft: {
        '& img': {
            width: 33,
            height: 33,
            borderRadius: 25
        }
    }
  
}));