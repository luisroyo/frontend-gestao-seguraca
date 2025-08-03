import { Grid } from '@mui/material';

// Wrapper para Grid v2 que remove props descontinuadas
export const Grid2 = (props: any) => {
    const { item, xs, sm, md, lg, xl, ...otherProps } = props;

    // Remove props descontinuadas do Grid v1
    const cleanProps = {
        ...otherProps,
        // Grid v2 usa container e item como boolean
        container: !item,
        // Grid v2 usa breakpoints diferentes
        ...(xs && { xs: xs }),
        ...(sm && { sm: sm }),
        ...(md && { md: md }),
        ...(lg && { lg: lg }),
        ...(xl && { xl: xl }),
    };

    return <Grid { ...cleanProps } />;
}; 