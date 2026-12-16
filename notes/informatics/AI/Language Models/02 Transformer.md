[^Date]: 2026.12.07
[^Title]: Transformer
[^Tag]: Informatics, Machine Learning, Language Models
[^Order]: 2

## Embedding

Embedding是模型的第一层，它有一个$V \times d_{\text{model}}$的待学习矩阵$E$，其中$V$是词表大小。输入一个长度为$n$的token序列$\{t_i\}$，对于第$i$个token $t_i$，取出$E$的第$t_i$行（一个$d_{\text{model}}$维的向量，记为$x_i$。Embedding就是把长为$n$的token序列映射为长为$n$的$d_{\text{model}}$维向量序列$\{\vec x_i\}_{i=1}^{n}$。

如果embedding仅仅是为了区分不同token，那么理论上只需要取$d_{\text{model}}=\log V$。然而在GPT-3 175B里，$V=50257,d_{\text{model}}=12288$，可见embedding远不止是为了辨别token，而是为每个token增加了容纳大量信息的可能性。这对应我们常说的“语义”，将会包括单词本身的语义和上下文产生的语义等。对已经完成预训练的模型的embedding层的矩阵$E$的可解释性研究发现，在这个$d_{\text{model}}$维向量空间里，语义对应空间的某一方向。例如，对`man`和`woman`这两个token的embedding向量做差，恰好和`king`和`queen`的差平行，这个方向就可以理解为“性别”这一语义的方向。这个向量空间有$d_{\text{model}}$维，由此可以推断模型大约可以建立$d_{\text{model}}$种独立的语义。

## Attention

自然语言里每个token的语义依赖于“上下文(context)”。仅仅通过embedding层，每个token只得到独立的表示。对于经过embedding的长为$n$的token序列$\{\vec x_i\}_{i=1}^{n}$（每个向量都是$d_{\text{model}}$维），它们要通过一个Attention Layer来彼此注入语义。

### Scaled Dot Product Attention

Attention所要实现的基本目标是使每个token以不同的权重为上下文中的其他token“分配注意力”：上下文里有的token对当前token影响重大，应当为它分配更大的注意力权重；有的token与当前token几乎无关，应当为它分配更小的注意力权重。

为了实现这一点，每个attention layer引入三个待学习的矩阵：一个query matrix $W_Q$，大小为$d_q \times d_{\text{model}}$；一个key matrix $W_K$，大小为$d_k \times d_{\text{model}}$）；一个value matrix $W_V$（$d_v \times d_{\text{model}}$）。对于$x=\{\vec x_i\}_{i=1}^{n}$中的每个$\vec x_i$，计算$\vec q_i = W_Q \vec x_i$；$\vec k_i=W_K\vec x_i$；$\vec v_i=W_V\vec x_i$。在最简单的场景里，$d_q=d_k=d_v=d_{\text{model}}$。那么$\vec q_i,\vec k_i$都是$d_k$维向量。$n$个$\vec q_i$和$n$个$\vec k_i$可以两两做内积，得到一张表格，其中第$i$列第$j$行是$\vec q_i\cdot \vec k_j$。这个表格称为“注意力分数矩阵(attention score matrix)”。

根据注意力分数矩阵，$\vec x_i$会根据$\vec q_i\cdot \vec k_j$这么多的程度来把注意力分配给$\vec x_j$。通常，我们会通过为这些分数做softmax来得到一个概率权重。我们在[多分类问题](/post/2tzrsc/#linear-multiclass-classification)中讨论过softmax函数，它能保证所有分数都被控制在$[0,1]$之间且和为$1$，并且使函数变得光滑方便求导。Softmax还为我们提供了一个方便的数学机制来控制注意力的“尖锐程度(sharpness)”：通过引入一个常数$T$（称为“温度(temperature)”），利用指数爆炸原理，$\dfrac{e^{s_w/T}}{\sum e^{s_i/T}}$在$T$很小时极大地放大了注意力分数高的对象，使得分布接近于one-hot；在$T$很大时，注意力分数的差距被磨平。

位置$i$得到概率权重向量$\vec p=\text{softmax}\left(\dfrac{\vec q_i \cdot \vec k_j}{T}\right)$以后，对于每个位置$j$，用$p_j\vec v_j$累加到$\vec x_i$上。也即，对于每个$\vec x_i$，attention layer计算$\sum\limits_{j\in [n]}p_j\vec v_j$累加到$\vec x_i$上。

上面的计算过程可以写成矩阵的形式：令$Q_{n\times d_k}=\begin{bmatrix}\vec q_1 & \cdots & \vec q_n\end{bmatrix}^\top$；$K_{n\times d_k}=\begin{bmatrix}\vec k_1 & \cdots & \vec k_n\end{bmatrix}^\top$；$V_{n\times d_k}=\begin{bmatrix}\vec v_1 & \cdots & \vec v_n\end{bmatrix}^\top$。那么，$n\times n$的$\vec q_i\cdot \vec k_j$内积表格（注意力分数矩阵）就是$QK^\top$。把矩阵的每一项除以$T$，记为$\dfrac{QK^{\top}}{T}$。对这个矩阵的每一列做softmax，得到的结果记为$\text{softmax}\left(\dfrac{QK^{\top}}{T}\right)$。用这个矩阵乘以$V$，得到$\begin{bmatrix}\sum\limits_{j\in [n]}p^{(1)}\vec v_j & \cdots & \sum\limits_{j\in [n]}p^{(n)}\vec v_j\end{bmatrix}^\top$。可见这个结果矩阵的第$i$行就是要最终累加到$\vec x_i$上的$d_v$维向量（也就是$d_{\text{model}}$维向量）。把这个结果矩阵记为$\text{Attention}(Q,K,V)$，得到
$$
\text{Attention}(Q,K,V)=\text{softmax}\left(\dfrac{QK^{\top}}{T}\right)V
\notag
$$
这个算法用内积$\vec q_i\cdot \vec k_j$作为$\vec v_j$系数作用到$\vec x_i$上，所以称为Scaled Dot Product Attention。可以这样理解这个机制：$Q,K$分别是语义空间里的一个线性变换，它们一起作用在语义向量列上。其中，Q是question的首字母，$W_Q$作用在$\vec x_i$上，仿佛在“提问”；K是key的首字母，$W_K$作用在$\vec x_j$上，仿佛在“回答”。$\vec x_i$的提问$\vec q_i$和$\vec x_j$的回答$\vec k_j$做点积，共同给出了$x_i$和$x_j$的“相关程度”。这个“程度”构成了注意力权重。用注意力权重缩放$\vec v_j$，V是value的首字母，它是最后累加到语义向量上的量。于是，attention layer就建立起了原始的语义向量列之间互相传递“上下文”信息的通道。

> 在原始论文Attention Is All You Need里，取温度$T=\sqrt{d_k}$。

### Multi-Head Attention

上面的Scaled Dot Product Attention中，只用了一套$W_Q,W_K,W_V$权重。人们发现，一组特定的$W_Q,W_K,W_V$只反应出某一种“特定的注意力模式”。比如，“形容词对名词的修饰”是一种注意力模式，而“前一名词对后一名词做范围上的限定”就对应另一种注意力模式了。当然，这只是个比喻，真实情况未必如此，但无论如何，实验表明的确存在多种结构差异较大的注意力模式。

下面介绍Multi-Head Attention注意力机制。我们依然假设$d_q=d_k=d_v$，但不再假设它们等于$d_{\text{model}}$。假设有$h$套attention，分别对应权重矩阵$W_Q^{(i)}\in \mathbb{R}^{d_k\times d_{\text{model}}}$，$W_K^{(i)}\in \mathbb{R}^{d_k\times d_{\text{model}}}$，$W_V^{(i)}\in \mathbb{R}^{d_k\times d_{\text{model}}}$。每套权重独立做attention，得到$\{\text{Attention}(Q^{(i)},K^{(i)},V^{(i)})\}_{i=1}^{h}$。价值向量的维数是$d_k$，我们需要再引入一个待学习的矩阵$W_O^{(i)}\in \mathbb{R}^{d_{\text{model}}\times d_k}$，它负责把$d_k$维的价值向量映射到$d_{\text{model}}$维。$h$个$d_{\text{model}}$维的价值向量再在$\vec x_i$上累加。

上面的过程也可以统一写成一套矩阵的形式。实践中，我们总是取$d_k$是$d_{\text{model}}$的因子，令$h\times d_k=d_{\text{model}}$。把$h$个待学习矩阵$W_Q^{(i)}$竖向拼接成大矩阵$W_Q\in \mathbb{R}^{hd_k\times d_{\text{model}}}$。同理，$W_K,W_V$也竖向拼接。$W_O^{(i)}$横向拼接成打矩阵$W_O$，定义$\text{MultiHead}(Q,K,V)$是把各个$\text{Attention}(Q^{(i)},K^{(i)},V^{(i)})$矩阵横向拼接后用$W_O$映射，也即$\text{MultiHead}(Q,K,V)=W_O\begin{bmatrix}\text{Attention}(Q^{(1)},K^{(1)},V^{(1)}) \cdots \text{Attention}(Q^{(h)},K^{(h)},V^{(h)})\end{bmatrix}^\top$，这是$d_{\text{model}}\times n$的矩阵，它已经把每个由$W_O^{(i)}$缩放到$d_{\text{model}}$维的价值向量累加到一起，只要把最终结果按列向量累加到$\vec x_i$上即可。

> 有研究分析过，$d_k$的维度不宜太大。工程证明，64~128是一个较好的平衡点。在GPT3中，$d_k$取$128$。

可以看到，Attention机制的复杂度是上下文的平方量级的。

### Causal Masking

上面我们讨论attention的时候，位置$i$的token可以“注意”到$1\sim n$中除了$i$以外的所有token。也即，它即注意前方，也注意后方。然而，在test-time预测next token的时候，模型只能看前方。这就在训练和实战之间产生了鸿沟：如果允许模型在训练时“往后看”，模型就会学会从后文找答案，而真实推理的时候并不存在一个提供“答案”的“后文”。

那么，我们直接要求在训练时模型也只能注意前文不能注意后文，这就是Causal masking（因果掩码），是最广泛使用的attention训练方法。在实践中，会直接在计算softmax的阶段才做masking，这样的确导致了一般的计算是浪费的，但GPU擅长做大矩阵乘法，相比于把它拆成不规则的小计算，这样做反而效率更高。

### KV-Cache

对于每个attention layer，causal masking保证了每个token只注意前文的token。这也意味着，对于$\vec x_i$提出的问题$\vec q_i$，只有$j<i$给出的回答$\vec k_j$是有用的，权重也只会累积到$j<i$的$\vec v_j$上。$\vec q_i$只会在$\vec x_i$提问时被用一次，之后再也不会使用了。同时，$\vec k_j=W_K\vec x_j$，$\vec v_j=W_V\vec x_j$，在同一轮attention计算中，随着$i$的增加，一个前方的固定的$j$的位置上$\vec k_j$与$\vec v_j$一旦算出就不会再改变，不需要反复计算。这就是KV-Cache，它大幅减少了attention所需的计算量。

## Feed-Forward Network

Token的语义向量序列通过一个attention layer之后，要立即再通过一个前馈层(Feed-Forward Network, FFN)。前馈层是和$n$个语义向量独立通过同一个待学习的矩阵做线性变化然后通过一个非线性的激活函数，这个结构和普通的多层感知机(Multi-Layer Perceptron, MLP)中的一层是完全相同的。一个attention layer加一个紧跟着的FFN构成一个transformer block。GPT-3有96个transformer block。

如果说attenton layer是为了让语义向量注入上下文的信息，那么FFN更像是模型在把线性层参数中存储着的“关于世界的知识”注入向量。一种理解方式如下：向量具有叠加性，这意味着我们可以认为语义向量可以具有“复合语义”。要考察语义向量是否“包含某一语义”，应当考察向量在“这一语义方向上的投影”。投影为正，说明包含这一语义；投影为零（正交），说明不包含这一语义；投影为负，说明包含相反的语义。“投影为零”和“投影为负”是截然不同的，例如“男”的反向是“女”，他们都包含了性别的语义，只有投影为零才说明不包含性别语义。

以最常见的激活函数$\text{ReLU}$为例。每个token $\vec x_i$都要计算$\text{ReLU}(W\vec x_i)$后累加到$\vec x_i$上，其中$W\in \mathbb{R}^{d_{\text{model}}\times d_{\text{model}}}$。$W$的每一行好像在做一个“关于某一语义方向的投影”，如果投影结果为正，$\text{ReLU}$会把结果原样保留；如果投影结果为负，$\text{ReLU}$会把结果整流，代表“没有这个方向的语义”。把这些结果再累加到$\vec x_i$上，就好像对$\vec x_i$的具体语义做了一次增强和整理。

现代大模型实验发现更多更好用的激活函数，列举如下：
- $\text{SiLU}(x)=x\cdot \sigma(x)=\dfrac{x}{1+e^{-x}}$；
- $\text{GLU}(x)= \sigma(W_1x)\cdot (W_2x)$；
- $\text{SwiGLU}(x)=W_2(\text{SiLU}(W_1x)\cdot (W_3x))$；

## Unembedding

在输入经过embedding与多个transformer block以后，模型设计认为经过了变换的语义向量串已经把预测next token所需要的全部信息都已经吸纳到最后一个token的向量上了。此时做unembedding，用一个待学习的方阵$W_U$（$d_{\text{model}}$维）乘以这最后一个向量，并对结果做softmax，认为这样得到的结果就是对下一个单词的预测的概率分布。预测next token就是按照概率分布采样。

## Post-Norm vs Pre-Norm

在整个pipeline的过程中，如果不适时对语义向量列做normalization，就会面临数值膨胀等各方面的问题。一般来说，每个transformer block都要做normalization。尽管如此，normalization还是有许多选择。是attention和FFN之后做一次，还是之前做一次，还是前后都做？是attention和FFN各做一次，还是一个transformer block只做一次？这些都没有标准答案。

一个常见的做法是attention和FFN之前各做一次。Normalization可以采用下面的均方根(root mean sqaure, RMS)的方法：
$$
\text{RMSNorm}(x_i)=\dfrac{x_i}{\text{RMS}(x)}g_i
\notag
$$
其中$\text{RMS}(x)=\sqrt{\frac{1}{d_{\text{model}}}\sum\limits_{i=1}^{d_{\text{model}}}x_i^2+\varepsilon}$，$g_i$是待学习参数，$\varepsilon$是超参数（一般取`1e-5`）。

在transformer block里，attention layer的结果和FFN的结果都以“残差(residual)”的结果累加到原始的$\vec x_i$上已经是共识，这可以避免恒等映射难以学习的问题：
$$
\begin{aligned}
x'&=x+\text{SelfAttention}(\text{RMSNorm}(x))\\
x'&=x+\text{FFN}(\text{RMSNorm}(x))
\end{aligned}
$$

## Rotary Position Embeddings(RoPE)

在原始的Attention中，我们只用$\vec q_i$和$\vec k_j$的点积来判断两个token的相关程度，我们忽略了token的位置信息（也即下标$i$和$j$）。而位置信息是重要的，“上文token交换位置语义不变”显然是荒谬的。

最直接的做法是：再建一张“位置embedding”表，第$i$个位置有一个向量$p_i$，把它加到语义向量上。GPT-2 就是这么做的。这一做法的核心思想是，把下标的“绝对位置”编码到token里。

另一个思路是编码“相对位置”：把$i-j$的信息注入$\vec q_i\cdot \vec k_j$。这次我们改变向量做内积时的夹角。固定一个常量$\theta$，设$\vec q_i\cdot \vec k_j$本来夹角为$\varphi$，也即$q_i\cdot k_j=\|q_i\|\|k_j\|\cos(\varphi)$，现在我们让它们之间的夹角扩大$(i-j)\theta$，内积修改为$\|\vec q_i\|\|\vec k_j\|\cos[(i-j)\theta+\varphi]$。如果采用这个方法，计算的复杂度是上下文的平方。这个方法还有一个缺陷：如果转了一整圈，那么信息的注入就无效了，因为我们无法从结果上区分转了一圈和没转。于是我们只能把$\theta$选的非常小。当上下文很长的时候，$\theta$必须选得非常小，位置信息的权重也就随之变得非常微薄了。

2021年，一篇论文提出了Rotary Position Embedding（RoPE），用一种精妙的构造解决了上面两个问题：

假设所有的$\{\vec q_i\}_{i=1}^n,\{\vec k_i\}_{i=1}^n$都在同一个平面上，那么我们可以直接调整向量本身的角度，而不必逐一在内积上计算张开夹角产生的贡献。具体来说，只需要把所有向量（$\vec q_i$和$\vec k_i$）都沿正方向旋转，$\vec q_i$和$\vec k_i$旋转的角度是$i\theta$，那么所有向量旋转以后，$\vec q_i$和$\vec k_j$之间的夹角自然就张开了$(i-j)\theta$。

但是实际$\{\vec q_i\}_{i=1}^n,\{\vec k_i\}_{i=1}^n$都是$d$维向量，它们不在同一个平面上。为此，我们把这个$d$维空间正交分解成$d/2$个正交子空间，每个子空间都是一个二维平面。工程上这很容易，只需按照向量的坐标表示，第一个子空间取前两个坐标剩下为0，第二个子空间取坐标3~4剩下为0，以此类推。我们可以在每个子空间里旋转向量的投影，下标为$i$的向量旋转的角度正比于$i$。于是在每个子空间里，$\vec q_i$和$\vec k_j$的投影之间张开了正比于$i-j$的角度。最后的内积是各个子空间投影的内积之和（正交性），所以$i-j$的信息确实注入到了最终结果上。这样，就能通过“绝对位置编码”的形式实现“相对位置编码”的效果了！

然而，这样仍然没有解决转圈循环的问题。如果每个子空间里向量旋转的角度都是$i\theta$，$\theta$关于所有子空间是常量，还是会出现循环的问题：用上标表示子空间上的投影，设$\vec q_i^{(t)}$和$\vec k_j^{(t)}$在旋转之前的初始夹角为$\alpha_t$，那么旋转之后的内积是$\sum\limits_{t}\|\vec q_i^{(t)}\|\|\vec k_j^{(t)}\|\cos[(i-j)\theta+\alpha_t]$。展开后得到$\sum\limits_t \|\vec q_i^{(t)}\|\|\vec k_j^{(t)}\|(\cos[(i-j)\theta]\cos\alpha_t - \sin[(i-j)\theta]\sin\alpha_t)= \left(\sum\limits_t \|\vec q_i^{(t)}\|\|\vec k_j^{(t)}\|\cos\alpha_t\right)\cos[(i-j)\theta]-\left(\sum\limits_t \|\vec q_i^{(t)}\|\|\vec k_j^{(t)}\|\sin\alpha_t\right)\sin[(i-j)\theta]=A\sin[(i-j)\theta+\varphi]$，其中$A,\varphi$是常数。由此可见，内积是关于$i-j$的正弦曲线，必然会出现周期性。

为此，RoPE在不同子空间采用不同的$\theta$。在第$t$个子空间里令$\theta_{t}=\Theta^{-\frac{2(t-1)}{d}}$，旋转后的内积变成了$\sum\limits_{t}\|\vec q_i^{(t)}\|\|\vec k_j^{(t)}\|\cos[(i-j)\cdot\Theta^{-\frac{2(t-1)}{d}}+\alpha_t]$。由于同时使用了不同的（更准确说，是不同数量级的）“旋转速度”，向量的投影在一些子空间循环重合时，会有转得“更慢的”和转得“更快的”向量投影在别的子空间以独立的节奏旋转，这样就用一种类似级数的方式避免了周期性。

综上所述，RoPE只需定义一个旋转矩阵，其中$R^{(i)}_t = \begin{bmatrix} \cos(i\cdot\theta_{t}) & -\sin(i\cdot\theta_{t}) \\ \sin(i\cdot\theta_{t}) & \cos(i\cdot\theta_{t}) \end{bmatrix}$：
$$
R^{(i)} = \begin{bmatrix} 
R^{(i)}_1 & 0 & 0 & \dots & 0 \\ 
0 & R^{(i)}_2 & 0 & \dots & 0 \\ 
0 & 0 & R^{(i)}_3 & \dots & 0 \\ 
\vdots & \vdots & \vdots & \ddots & \vdots \\ 
0 & 0 & 0 & \dots & R^{(i)}_{d/2}\end{bmatrix}
\notag
$$

RoPE直接对每个独立的向量操作，操作完就固定，这使得KV-Cache依然能做。

## Reference

[1] Vaswani et al. - *Attention is all you need*
[2] Su et al. - *RoFormer: Enhanced transformer with rotary position embedding*
[3] 3Blue1Brown - *Deep Learning Series*
[4] Stanford CS336 Language Modeling from Scratch - *Assignment 1: Language Modeling & Transformer Implementation*



















