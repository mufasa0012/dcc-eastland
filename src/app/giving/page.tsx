
'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { Copy, Check, Gift, ArrowLeft } from 'lucide-react';
import { addDonation } from '@/services/donationService';
import { cn } from '@/lib/utils';

const givingOptions = [
    { 
        label: "Tithe", 
        description: "Honoring God with the first fruits of our labor.",
        paybill: "247247", 
        account: "013011" 
    },
    { 
        label: "Offering/Sadaka", 
        description: "Supporting the general ministries and operations of the church.",
        paybill: "247247", 
        account: "013011" 
    },
    { 
        label: "Thanksgiving", 
        description: "A special gift to express gratitude for God's blessings.",
        paybill: "247247", 
        account: "013011" 
    },
    { 
        label: "Sacrifice", 
        description: "A sacrificial gift for special projects.",
        paybill: "247247", 
        account: "013011",
        hasNote: true,
    },
    { 
        label: "Project", 
        description: "Contribute to a specific church project.",
        paybill: "247247", 
        account: "013011",
        hasNote: true,
    },
];

type GivingOption = typeof givingOptions[0];

const GivingCard = ({ option }: { option: GivingOption }) => {
    const [isPending, startTransition] = useTransition();
    const [note, setNote] = useState('');
    const [phone, setPhone] = useState('');
    const [amount, setAmount] = useState('');
    const [copied, setCopied] = useState<string | null>(null);
    const [step, setStep] = useState(1);

    const copyToClipboard = (text: string, field: string) => {
        navigator.clipboard.writeText(text);
        setCopied(field);
        toast({
            title: "Copied to Clipboard!",
            description: `${field} has been copied.`,
        });
        setTimeout(() => setCopied(null), 2000);
    };

    const handleProceed = () => {
        const numericAmount = parseFloat(amount);
        if (isNaN(numericAmount) || numericAmount <= 0) {
             toast({
                title: "Invalid Amount",
                description: "Please enter a valid amount.",
                variant: "destructive"
            });
            return;
        }
        if (!/^(254)?[0-9]{9}$/.test(phone.replace(/\s/g, ''))) {
             toast({
                title: "Invalid Phone Number",
                description: "Please enter a valid Safaricom number (e.g., 254712345678).",
                variant: "destructive"
            });
            return;
        }

        startTransition(async () => {
            const result = await addDonation({
                amount: numericAmount,
                note: `${option.label}${note ? `: ${note}` : ''}`,
                phone: phone,
                date: new Date().toISOString()
            });

            if (result.success) {
                toast({
                    title: "Donation Logged",
                    description: "Thank you! Please complete the payment on your phone.",
                });
                setStep(2); // Move to next step
            } else {
                toast({
                    title: "Error",
                    description: result.message,
                    variant: "destructive"
                });
            }
        });
    }

    return (
        <Card className="shadow-lg hover:shadow-xl transition-shadow border-t-4 border-primary flex flex-col overflow-hidden">
            <div className={cn("transition-transform duration-500", step === 2 && '-translate-x-full')}>
                {/* Step 1: Input amount and phone */}
                <div className="p-6 space-y-4">
                    <CardHeader className="p-0">
                        <div className="flex items-center gap-4">
                            <div className="bg-primary/10 text-primary p-3 rounded-full">
                                <Gift className="h-6 w-6" />
                            </div>
                            <CardTitle className="text-2xl">{option.label}</CardTitle>
                        </div>
                        <CardDescription className="pt-2">{option.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 space-y-4">
                        <Input
                            type="number"
                            placeholder="Amount (KES)"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            disabled={isPending}
                        />
                        <Input
                            type="tel"
                            placeholder="M-Pesa Phone (e.g. 2547...)"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            disabled={isPending}
                        />
                        {option.hasNote && (
                        <Textarea 
                            placeholder="Add a prayer request or note (optional)..." 
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            disabled={isPending}
                        />
                        )}
                    </CardContent>
                    <CardFooter className="p-0">
                        <Button onClick={handleProceed} disabled={isPending || !amount || !phone} className="w-full">
                            {isPending ? 'Processing...' : 'Proceed to Give'}
                        </Button>
                    </CardFooter>
                </div>
            </div>
            <div className={cn("absolute top-0 left-0 w-full h-full bg-card p-6 flex flex-col transition-transform duration-500", step === 1 && 'translate-x-full')}>
                 {/* Step 2: Show payment details */}
                <button onClick={() => setStep(1)} className="flex items-center gap-2 text-sm font-medium text-primary hover:underline mb-4">
                    <ArrowLeft className="h-4 w-4" />
                    Back
                </button>
                <CardHeader className="p-0">
                    <CardTitle className="text-2xl">Complete Your Donation</CardTitle>
                    <CardDescription className="pt-2">Use the details below to complete your M-Pesa payment for <span className="font-bold text-primary">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(Number(amount))}</span>.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 flex-grow mt-4 p-0">
                    <div>
                        <label className="text-sm font-medium text-muted-foreground">Paybill Number</label>
                        <div className="flex items-center gap-2 mt-1">
                            <Input readOnly value={option.paybill} className="font-mono bg-secondary/70"/>
                            <Button variant="outline" size="icon" onClick={() => copyToClipboard(option.paybill, `paybill-${option.label}`)}>
                                {copied === `paybill-${option.label}` ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                            </Button>
                        </div>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-muted-foreground">Account Number</label>
                        <div className="flex items-center gap-2 mt-1">
                            <Input readOnly value={option.account} className="font-mono bg-secondary/70"/>
                            <Button variant="outline" size="icon" onClick={() => copyToClipboard(option.account, `account-${option.label}`)}>
                                {copied === `account-${option.label}` ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                            </Button>
                        </div>
                    </div>
                </CardContent>
                 <CardFooter className="p-0">
                    <p className="text-xs text-muted-foreground text-center w-full">Thank you for your generosity! Your gift helps us continue our mission.</p>
                </CardFooter>
            </div>
        </Card>
    );
};


export default function GivingPage() {
    return (
        <>
            <section className="relative h-60 flex items-center justify-center text-center text-white">
                <Image
                    src="https://placehold.co/1600x400.png"
                    alt="Hands offering a gift"
                    fill
                    style={{ objectFit: 'cover' }}
                    className="absolute z-0"
                    data-ai-hint="giving charity"
                    priority
                />
                <div className="absolute inset-0 bg-black/60 z-10"></div>
                <div className="relative z-20 container px-4">
                    <h1 className="text-4xl md:text-5xl font-black drop-shadow-lg">
                        Online Giving
                    </h1>
                    <p className="text-lg md:text-xl text-primary-foreground/90 max-w-3xl mx-auto drop-shadow-md mt-2">
                        Partner with us in ministry through your generous contributions.
                    </p>
                </div>
            </section>

            <section className="py-16 lg:py-24 bg-secondary/20">
                <div className="container px-4">
                    <div className="max-w-4xl mx-auto text-center mb-12">
                         <h2 className="text-3xl font-bold">How to Give</h2>
                         <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
                            Choose a giving category below, enter your details, and follow the instructions to complete your donation via M-Pesa.
                         </p>
                    </div>
                    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                        {givingOptions.map((option) => (
                            <GivingCard key={option.label} option={option} />
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
