import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({

    container: {
        display: 'flex',
        flexDirection: 'column',
        overflowX: 'auto',
        height: 'calc(64vh)', 
        marginLeft: 50,
        marginTop: 13,
        overflowY:'auto'
    },
    boxProcess:{
        backgroundColor:colors?.white,
        border: `1px solid ${colors?.borderGray}`,
        borderRadius: 5,
        display: 'flex',
        alignItems: 'center',
        marginBottom: 10,
        padding:'15px 0px 15px 20px',
        flexWrap: 'wrap',
        flexGrow: 1,
        marginLeft: 50
    },
    boxRightProcess: {
        width: '100%',
        display: 'flex',
        flexWrap: 'wrap',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingLeft: 30,
        alignContents: 'flex-end'
    },
    iconsTree: {
        width:15,
        height:15
    },
    txtTree:{
        paddingLeft:4,
        fontSize:14,fontWeight:'700'
    },
    boxTree:{
        height:27,
        display:'flex',
        alignItems:'center',
        justifyContent:'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 5,
        minWidth: 60,
        marginRight: 13
    },
    boxSpaceRow:{
        display:'flex', justifyContent:'space-between'
    },
    boxColumn:{
        display:'flex',flexDirection:'column'
    },
    boxAlignCenRow:{
        width:'100%',
        display:'flex',
        flexDirection: 'row',
        flexWrap:'wrap'
    },
    bodyLeft:{
        width:'80%', display:'flex',alignItems:'center'
    },
    statusTask: {
        display: 'flex',
        borderRadius: 5,
        height: 24,
        color: 'white',
        padding: '4px 10px',
        fontSize: 12,
        whiteSpace: 'nowrap'
    },
    boxIconValue:{
        display:'flex',alignItems:'center',paddingRight:'6%'
    },
    subTitle:{
        fontWeight:'400',
        fontSize: 16,
        color: colors?.black,
    },
    iconClock:{
        width: 14, height: 14,
    },
    avatarStyle:{
        width:38, height:38, borderRadius:'50%'
    },
    infoUsers: {
        display: 'flex',
        alignItems: 'center',
        margin: 'auto'
    },
    txtClock:{
        paddingLeft:4,
        fontSize:14,
        fontWeight:'400'
    },
    txtUsername:{
        fontSize:14,
        fontWeight:400,
        color:colors?.black,
        height: 21,
        // textAlign: 'center'
    },
    iconArrow:{
        width:9, height:14,
        marginLeft:10,marginRight:10
    },
    iconNodata:{
        alignSelf:'center',
        width:84,height:75,marginTop:20 
    },
    flexCol:{
        display:'flex',flexDirection:'column',
        justifyContent:'center',
        alignItems:'center' 
    },
    userInfo: {
        height: 100,
        minWidth: 200,
        maxWidth: 400,
        padding: '10px 14px',
        display: 'flex',
        flexDirection: 'column',
    },
    userName: {
        fontSize: 16,
        fontWeight: 400,
        color: '#000000',
    },
    userPhone: {
        display: 'flex',
        flexDirection: 'row',
        marginTop: 8,
        fontSize: 14,
        fontWeight: 400,
        color: '#000000',
        '& img': {
            width: 15,
            height: 15,
            marginRight: 8
        }
    },
    userEmail: {
        display: 'flex',
        flexDirection: 'row',
        marginTop: 8,
        fontSize: 14,
        fontWeight: 400,
        color: '#000000',
        '& img': {
            width: 15,
            height: 15,
            marginRight: 8
        }
    },
    workStatic: {
        display:'flex', 
        flexDirection: 'column',
        justifyContent: 'center',
        margin: '4px 15px'
    },
    deviderCustom: {
        width: 3,
        backgroundColor: '#F5F5F5',
        height: 60,
        margin: 'auto'
    },
    workStatusLabel: {
        color: '#999999',
        fontSize: 14,
        fontWeight: 400,
        marginBottom: 5
    },
    workCount: {
        fontSize: 16,
        fontWeight: 700
    },
    '@media (max-width: 1700px)': {
        container: {
            height: '60vh'
        }
    },
    '@media ( max-width: 1193px)': {
        container: {
            height: '58vh'
        }
    },
    '@media (max-width: 1115px)': {
        container: {
            marginLeft: 0
        },
        boxProcess: {
            marginLeft: 0
        },
        boxColumnItem: {
            maxWidth: '100%',
            flexBasis: '100%'
        },
        infoUsers: {
            marginTop: 15
        },
    },
    '@media (max-width: 890px)': {
        container: {
            height: '53vh'
        }
    },
    '@media (max-width: 740px)': {
        container: {
            height: '51vh'
        }
    },
}));