import {
    Body,
    Container,
    Head,
    Heading,
    Html,
    Img,
    Link,
    Preview,
    Section,
    Text,
    Tailwind,
} from "@react-email/components";
import * as React from "react";

interface NewsletterEmailProps {
    subject: string;
    content: string; // HTML content from editor
    parishName: string;
    parishLogo?: string;
    unsubscribeUrl?: string; // Optional for now, MailerLite adds its own
}

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "";

export const NewsletterEmail = ({
    subject,
    content,
    parishName = "Farnosť",
    parishLogo,
}: NewsletterEmailProps) => {
    return (
        <Html>
            <Head />
            <Preview>{subject}</Preview>
            <Tailwind>
                <Body className="bg-white font-sans">
                    <Container className="mx-auto py-5 px-4 max-w-2xl bg-white border border-[#eaeaea] rounded my-10 shadow-sm">
                        <Section className="mt-8 mb-8 text-center">
                            {parishLogo ? (
                                <Img
                                    src={parishLogo}
                                    width="64"
                                    height="64"
                                    alt={parishName}
                                    className="mx-auto mb-4 rounded-full"
                                />
                            ) : (
                                <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center text-xl font-bold text-gray-400">
                                    {parishName.charAt(0)}
                                </div>
                            )}
                            <Heading className="text-2xl font-bold text-gray-900 m-0">
                                {parishName}
                            </Heading>
                            <Text className="text-gray-500 mt-1">Newsletter</Text>
                        </Section>

                        <Section className="px-4">
                            <div dangerouslySetInnerHTML={{ __html: content }} className="prose prose-sm max-w-none text-gray-700" />
                        </Section>

                        <Section className="mt-12 pt-8 border-t border-gray-100 text-center">
                            <Text className="text-gray-400 text-xs">
                                Tento email ste dostali, pretože ste sa prihlásili na odber noviniek farnosti {parishName}.
                            </Text>
                            <Text className="text-gray-400 text-xs mt-2">
                                <Link href="{$unsubscribe}" className="text-gray-400 underline">
                                    Odhlásiť sa z odberu
                                </Link>
                            </Text>
                        </Section>
                    </Container>
                </Body>
            </Tailwind>
        </Html>
    );
};

export default NewsletterEmail;
