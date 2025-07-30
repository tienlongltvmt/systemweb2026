import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

//button Actions
export default makeStyles((theme) => ({
    staffsContainer:{
        border: '1px solid #E7E7E7',
        marginTop: 10,
        padding:'10px 15px 10px 15px',
        borderRadius:5,
        width: '100%',
        display:'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap:'wrap'
    },
    profileName:{
        fontSize:16,
        fontWeight: '500',
    },
    processContainer:{
        display:'flex',
        flexWrap: 'wrap',
        alignItems:'center',
        justifyContent: 'space-between',
        height:'100%',
        width: '27%'
    },
    titleStaffs:{
        display: 'flex',
        // justifyContent : 'baseline'
    },
    infoContainer: {
        display:'flex',
        width: '100%',
        justifyContent:'space-between',
        marginTop: 3
    },
    profileStaffsContainer:{
        display:'flex',
        alignItems: 'center',
        width:'35%'
    },

    emergencyText: {
        // color: '#4A90E2',
        color:'#000000',
        fontSize: 14,
        fontWeight: '400',
    },
    warningText:{
        // color: '#F8BD13',
        color:'#000000',
        fontSize: 14,
        fontWeight: '400',
    },
    normalText: {
        // color: '#999999',
        color:'#000000',
        fontSize: 14,
        fontWeight: '400',
    },
    ShapeContainer:{
        display:'flex',alignIte:'center',
        justifyContent:'center',
        width:'35%'
    },
    blockRight: {
        display: 'flex',
        width: '40%',
        justifyContent: 'space-between'
    },
    textShape:{
        width:'50%',
        display:'flex',
        flexWrap:'wrap',
        flexDirection:'column',
        justifyContent: 'center',
        alignItems:'flex-start',
        padding:'10px 0px 10px 0px',
    },
    profileBox:{
        width:'65%',
        alignSelf: 'center',
        marginLeft: 12,
    },
    textIcon:{
        fontSize:14,
        fontWeight:'300',
        alignSelf:'center'
    },
    '@media (max-width: 1140px, min-width: 1024px)': {
        profileStaffsContainer:{
            display:'flex',
            flexDirection:'column',
            alignItems: 'center',
            width:'30%'
        },
        profileBox:{
            width:'95%',
            textAlign:'center',
            marginLeft: 12,
        },
        ShapeContainer:{
            display:'flex',alignIte:'center',
            justifyContent:'center',
            width:'40%'
        },
        processContainer:{
            display:'flex',
            flexWrap: 'wrap',
            alignItems:'center',
            justifyContent: 'center',
            height:'100%',
            width: '30%'
        }
    },
    '@media (max-width: 1023px)': {
        staffsContainer:{
            border: '1px solid #E7E7E7',
            marginTop: 10,
            padding:'10px 15px 10px 15px',
            borderRadius:5,
            width: '100%',
            display:'flex',flexDirection:'column',
        },
        profileStaffsContainer:{
            display:'flex',
            width:'100%',
            paddingLeft: 15
        },
        profileBox:{
            width:'65%',
            marginLeft: 12,
        },
        ShapeContainer:{
            display:'flex',
            justifyContent: 'flex-start',
            width:'100%'
        },
        processContainer:{
            width: '90%',
            height:'30%'
        },
        textShape:{
            width:'60%',
            display:'flex',
            flexWrap:'wrap',
            flexDirection:'column',
            justifyContent: 'space-around',
            alignItems:'flex-start',
            padding:'10px 0px 10px 0px',
            marginLeft:'-10%'
        }
    },
}));