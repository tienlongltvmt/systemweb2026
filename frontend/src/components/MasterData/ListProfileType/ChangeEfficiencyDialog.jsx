import ButtonContainer from "@commons/Button/ButtonContainer";
import CustomizedDialogs from "@commons/CustomizedDialogs";
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Typography } from "@material-ui/core";
import React from "react";
import { useForm } from "react-hook-form";

const ChangeEfficiency = props => {
    const { open, setOpen, title, content, onApprove } = props;

    const Content = () => {
        const {
            formState: { errors },
            handleSubmit,
            control,
        } = useForm({
            resolver: yupResolver({}),
        });

        const handleAction = () => { }

        return (
            <form
                autoComplete="off"
                role="presentation"
                onSubmit={handleSubmit && handleSubmit(handleAction)}
                onKeyPress={(e) => {
                    if (e.key === 'Enter') e.preventDefault();
                }}
            >
                <Box height='70px' width='370px'>
                    <Box height='30px' overflow='auto'>
                        <Typography>{content}</Typography>
                    </Box>

                    <Box display="flex" style={{ gap: 8 }} justifyContent="flex-end" pt={1}>
                        <ButtonContainer
                            onClick={() => {
                                setOpen(false);
                            }}
                            style={{ backgroundColor: '#D6D6D6', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px', height: 36 }}
                            title="Hủy bỏ"
                        />
                        <ButtonContainer
                            onClick={onApprove}
                            style={{ backgroundColor: '#D6D6D6', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px', height: 36 }}
                            title="Đồng ý"
                        />
                    </Box>
                </Box>
            </form>
        );
    };

    return(
        <CustomizedDialogs open={open} setOpen={setOpen} title={title} content={<Content />} />
    )
}

export default ChangeEfficiency;