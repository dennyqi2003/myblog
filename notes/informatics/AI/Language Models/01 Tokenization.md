[^Date]: 2026.12.07
[^Title]: Tokenization
[^Tag]: Informatics, Machine Learning, Language Models
[^Order]: 1

Tokenization就是把文本划分成token。Tokenization需要设计专门的算法，而不是简单地按照空格或字符来划分，这是因为tokenization需要在“词表大小”和“token数”之间达到一个最优点的平衡：词表越大，分词所需要的token就越少，模型在输入输出embedding的时候就需要更多的参数，训练模型就需要更多算力；词表越小，embedding需要的参数就少，但是token就变得更多，而attention是平方复杂度的，token越多上下文拉得越长，效率就越低。

## Byte Pair Encoding

BPE的做法是：扫描用于训练tokenizer的整个语料库，统计所有长为2的子串(byte pairs)的出现频率，出现频率最高的压缩成一个新token。以此类推。每次循环，词表增加1，直到达到要求的词表上限。

假设原始字符串是`aaabdaaabac`。第一次发现出现频率最高的是`aa`（有重复就选字典序最小的，或者最大的，或者随便选一个），于是令`Z=aa`，压缩得到`ZabcZabac`。第二次发现出现频率最高的是`ab`，于是令`Y=ab`，压缩得到`ZYdZYac`。第三次发现出现频率最高的是`ZY`，于是令`X=ZY`（也就是`X=aaab`），压缩得到`XdXac`。这样做完之后我们选择暂时停止。

从上面的例子可以看到，刚开始词表大小为$4$，分词数为$11$。最后，词表大小扩展为$7$，分词数变成了$5$。

## Pre-Tokenization

如果单纯使用BPE算法，`dog`，`dog.`，`dog?`很有可能是合并之后的不同的token，因为dog出现在句末并且衔接标点符号的情况很常见。但无论是直觉上还是实验上，这都是不好的，`dog`这个词本身有较明确的语义，我们不应该在分词的时候把有语义的对象和标点符号混为一谈。因此，在分词的时候，我们需要避免一些常见模式的字符pattern被BPE合并。

另一方面，原始的BPE算法每合并一次都需要扫描整个语料库，这在计算效率上很低。为了提高效率，我们可以先进行一些粗粒度的分词。例如，“text”这个词整体可能已经出现了几十次。在这种情况下，因为“text”一词中“t”和“e”本身就是相邻的，这样我们就可以直接将它们的计数增加10，而无需在整个语料库中逐个搜索。

针对以上两个问题，我们可以采取这样的做法：在执行BPE之前，先按照若干特定的正则表达式做匹配，把那些规定的模式隔开，这样我们先粗粒度地把语料库分出了一堆pre-token。先统计每个pre-token的频率，然后在pre-token上遍历byte-pair，计数时乘以刚才统计的频率。实践中，这里还有优化、并行的空间。

常见的正则匹配模式包括，一个或多个标点符号，连续空格，`'ll`、`'ve`等常见分隔符，等等。

> GPT-2写python比写其他语言差，这和空格的tokenize有关。因为python是用缩进来控制scope的。GPT-2会把单个空格变成一个token，于是python代码的context就巨长无比，模型的注意力就变差。
>
> 为了提高模型的算数能力，GPT-4在正则匹配模式中禁止超过3个连续数字被分到同一个词里。

通常，我们还会引入若干special token。在GPT-2中，只使用了一个special token `|<endoftext>|`，用来表示一段文本的结束。在ChatGPT系列的微调模型中，还增加了`<|im_start|>`，`<|im_sep|>`，`<|im_end|>`等用来标识对话开始和结束的special token。在pre-tokenize的时候，需要跳过这些special token。

## Encoding & Decoding

Tokenizer是完全独立于LLM的算法。它不涉及LLM的任何参数和训练（比如根据loss来重新分词），而是在LLM预训练之前就要做好的。

BPE训练出来一个tokenizer以后，这个tokenizer会按顺序保存训练过程中每一次合并。因此，之后我们拿这个tokenizer去tokenize任何一段给定文本的时候，我们只需要按照“训练出来的合并顺序”去合并一遍就好了（当然也得先做pre-tokenizing）。这就是BPE tokenizer的encoding。

> Encoding有一个算法层面的优化：不要遍历merge列表然后在pretoken列表上去查找是否存在可合并的pair，而是对于merge列表维护每个可合并的pair在merge列表的下标（合并优先级），这样只需要对于每个pretoken按优先级执行合并即可。

Decoding就更简单了，只需要把token对应的字符串打印出来即可。

## Data

为tokenizer准备的数据集通常也独立于LLM预训练的数据集。为tokenizer准备的数据集需要精心构造，比如，如果tokenizer里有很多日语，那么日语的token就会被压缩得更多，最终导致LLM读日语所需要的token更少。

现在常用的tokenizer，对于同样语义的句子，英文需要的token会少于日语、韩语等。因此可以想象，日语、韩语表达同样的意思会占掉更多的context，而LLM的context是有上限的。从这个角度看，我们会觉得对于现在的LLM而言，英语的效率高于日语和韩语。这个现象在研究中有个常见的说法叫"token 税"（tokenization tax）。不过，这个膨胀现象在现代tokenizer上已经没有这么夸张了。现代的词表扩张后，有意给多语言分配更多词表空间。日语、韩语、中文的膨胀系数比 GPT-3 时代小了很多，对高资源语言来说，现在大致是一点几倍，而不是早年的好几倍。同样的文本，GPT-4的tokenizer分出来的token数也要显著少于GPT-2分出来的token数。另外，token 多不等于质量差，对每个 token 的计算量是一样的，表达同一个意思用的 token 更多，意味着模型在这段内容上花了更多计算。当然，在实际应用中，模型的表现还取决于模型是在什么样语言分布的语境下被训练出来的。总体而言，对于如今现代的大模型来说，中文作为高资源语言，其表现基本和英文差不多。实验只显示，真正持续存在差距的是低资源语言，例如约鲁巴语。

如果一个长单词（比如某网络用户名）在tokenizer训练时反复出现，它会被合并为一个单独的token。而在LLM预训练的时候不再出现关于这个token的数据，这个token的embedding就永远不会被激活，模型在被问到关于这个token的问题的时候就会出现不受控制的行为，比如辱骂用户。这提醒我们AI安全和对齐的问题很有可能会追溯到tokenization，而不仅仅是效率问题。

> Token为什么是现在这样划分的？能找到更好的划分吗？如果不能的话，这对应某种现象吗？智能在理解世界时的基本单位，地球上不同文化的人类创造了不同的符号，在我们整合全世界的文化的时候，所使用的表示方法的基本单位，是不是就是我们现在所建立的“token”这一概念呢？Token以现在的方式存在，和进化论有点联系，似乎是人类的符号要从分散的各国语言，进化到现在这样的表示方法了。

## Reference

[1] Andrej Karpathy - *Let's build the GPT Tokenizer*
[2] Stanford CS336 - *Language Modeling from Scratch* Spring 2026
