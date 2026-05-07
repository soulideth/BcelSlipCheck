import { Avatar, Card, CardContent, CardHeader, Divider, Grid, Stack, Typography, Box } from '@mui/material';
import React from 'react';
import { NumericFormat } from 'react-number-format';
import {
    Clock as ScheduleIcon,
    Calendar as EventNoteIcon,
    ArrowUpDown as SwapVertIcon
} from 'lucide-react';

const OneProofSlipCard = ({ OneProofData }) => {
    return (
        <Card variant="outlined" sx={{ maxWidth: 600, width: '100%', display: 'flex', justifyContent: 'center', margin: '16px auto', p: 1, bgcolor: 'rgba(0,0,0,0.02)', borderColor: 'rgba(0,0,0,0.05)', borderRadius: '16px' }}>
            <Stack alignItems="center" justifyContent="center" sx={{ width: '100%' }}>
                <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', width: '100%' }}>
                    <img
                        src="/oneproof.svg"
                        alt="OneProof"
                        style={{ width: '100%', maxWidth: 120, height: 'auto' }}
                    />
                </Box>
                <Stack direction="row" spacing={1} sx={{ mb: 2, width: '100%', justifyContent: 'center' }}>
                    <Typography sx={{ color: '#00e676', fontSize: '2.125rem', fontWeight: 700, textAlign: 'center' }}>
                        <NumericFormat
                            value={OneProofData?.amount}
                            displayType="text"
                            thousandSeparator={true}
                            allowNegative={true}
                        />
                    </Typography>
                    <Typography variant="subtitle1" sx={{ color: '#00e676', mt: 1.5, fontWeight: 500 }}>
                        {OneProofData?.ccy}
                    </Typography>
                </Stack>

                <Divider sx={{ width: '100%', opacity: 0.1, mb: 1 }} />

                {/* From Account */}
                <Stack spacing={0.5} alignItems="center" justifyContent="center" sx={{ width: '100%', py: 1, textAlign: 'center', display: 'flex' }}>
                    <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', mb: 1 }}>
                        <Avatar sx={{ bgcolor: 'rgba(0,0,0,0.05)', color: '#757575', width: 32, height: 32, fontSize: '0.875rem' }}>
                            S
                        </Avatar>
                    </Box>
                    <Typography sx={{ fontSize: 10, color: '#757575', textTransform: 'uppercase' }}>From Account</Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#212121' }}>
                        {OneProofData?.sendername || OneProofData?.sourcename}
                    </Typography>
                    <Typography sx={{ fontSize: '0.875rem', color: '#757575' }}>
                        {OneProofData?.sourceaccount || '****'}
                    </Typography>
                </Stack>

                <Box sx={{ py: 0.5, display: 'flex', justifyContent: 'center', width: '100%' }}>
                    <SwapVertIcon size={20} color="#d42026" />
                </Box>

                {/* To Account */}
                <Stack spacing={0.5} alignItems="center" justifyContent="center" sx={{ width: '100%', py: 1, textAlign: 'center', display: 'flex' }}>
                    <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', mb: 1 }}>
                        <Avatar sx={{ bgcolor: 'rgba(212, 32, 38, 0.1)', color: '#d42026', width: 32, height: 32, fontSize: '0.875rem' }}>
                            D
                        </Avatar>
                    </Box>
                    <Typography sx={{ fontSize: 10, color: '#757575', textTransform: 'uppercase' }}>To Account</Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#212121' }}>
                        {OneProofData?.destinationname || 'Aone Account'}
                    </Typography>
                    <Typography sx={{ fontSize: '0.875rem', color: '#757575' }}>
                        {OneProofData?.destinationaccount}
                    </Typography>
                </Stack>

                <Divider sx={{ width: '100%', opacity: 0.1, my: 2 }} />

                <CardContent sx={{ width: '100%', pt: 0 }}>
                    <Grid container spacing={2}>
                        <Grid item xs={6}>
                            <Stack direction="row" spacing={1} alignItems="center" justifyContent="center">
                                <ScheduleIcon size={20} color="#d42026" />
                                <Box>
                                    <Typography variant="caption" sx={{ color: '#757575', display: 'block', textAlign: 'left' }}>
                                        Time
                                    </Typography>
                                    <Typography sx={{ fontSize: '0.875rem', color: '#212121', textAlign: 'left' }}>
                                        {OneProofData?.txntime || OneProofData?.txtime}
                                    </Typography>
                                </Box>
                            </Stack>
                        </Grid>
                        <Grid item xs={6}>
                            <Stack direction="row" spacing={1} alignItems="center" justifyContent="center">
                                <EventNoteIcon size={20} color="#d42026" />
                                <Box>
                                    <Typography variant="caption" sx={{ color: '#757575', display: 'block', textAlign: 'left' }}>
                                        Reference
                                    </Typography>
                                    <Typography sx={{ fontSize: '0.875rem', color: '#212121', textAlign: 'left' }}>
                                        {OneProofData?.fccref}
                                    </Typography>
                                </Box>
                            </Stack>
                        </Grid>
                    </Grid>

                    {OneProofData?.description && (
                        <Box sx={{ mt: 2, p: 1.5, bgcolor: 'rgba(0,0,0,0.03)', borderRadius: '8px' }}>
                            <Typography variant="caption" sx={{ color: '#757575', display: 'block' }}>Description</Typography>
                            <Typography sx={{ fontSize: '0.875rem', color: '#212121' }}>{OneProofData.description}</Typography>
                        </Box>
                    )}
                </CardContent>
            </Stack>
        </Card>
    );
};

export default OneProofSlipCard;
